from fastapi import APIRouter, HTTPException, Request, Header
from typing import Optional
from pydantic import BaseModel
from models import PaymentMethod, PaymentStatus, PaymentTransaction, MessageResponse
from database import (
    get_order_by_id,
    update_order_status,
    create_payment_transaction,
    get_payment_transaction_by_session,
    update_payment_transaction
)
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest
import os
import logging
from urllib.parse import urlparse

router = APIRouter(prefix="/api/payments", tags=["payments"])

logger = logging.getLogger(__name__)

# Initialize Stripe
STRIPE_API_KEY = os.getenv("STRIPE_API_KEY")

class PaymentCreateRequest(BaseModel):
    order_id: str
    amount: float
    currency: str = "USD"
    success_url: str
    cancel_url: str

class PaymentStatusResponse(BaseModel):
    session_id: str
    status: str
    payment_status: str
    amount_total: float
    currency: str
    order_id: Optional[str] = None

@router.post("/stripe/create-session")
async def create_stripe_payment_session(request: Request, payment_request: PaymentCreateRequest):
    """Create Stripe checkout session"""
    try:
        # Validate order exists
        order_data = await get_order_by_id(payment_request.order_id)
        if not order_data:
            raise HTTPException(status_code=404, detail="Order not found")
        
        # Get host URL from request
        host_url = str(request.base_url).rstrip('/')
        webhook_url = f"{host_url}/api/payments/stripe/webhook"
        
        # Initialize Stripe checkout
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
        
        # Prepare success and cancel URLs
        success_url = f"{payment_request.success_url}?session_id={{CHECKOUT_SESSION_ID}}"
        cancel_url = payment_request.cancel_url
        
        # Create checkout session
        checkout_request = CheckoutSessionRequest(
            amount=payment_request.amount,
            currency=payment_request.currency,
            success_url=success_url,
            cancel_url=cancel_url,
            metadata={
                "order_id": payment_request.order_id,
                "payment_method": "stripe",
                "store": "hamza_tiktok"
            }
        )
        
        session: CheckoutSessionResponse = await stripe_checkout.create_checkout_session(checkout_request)
        
        # Create payment transaction record
        payment_transaction = {
            "order_id": payment_request.order_id,
            "session_id": session.session_id,
            "payment_method": PaymentMethod.stripe.value,
            "amount": payment_request.amount,
            "currency": payment_request.currency,
            "status": PaymentStatus.pending.value,
            "payment_intent_id": session.session_id,
            "metadata": {
                "order_id": payment_request.order_id,
                "checkout_url": session.url,
                "success_url": success_url,
                "cancel_url": cancel_url
            }
        }
        
        await create_payment_transaction(payment_transaction)
        
        logger.info(f"Stripe checkout session created for order {payment_request.order_id}: {session.session_id}")
        
        return {
            "checkout_url": session.url,
            "session_id": session.session_id,
            "order_id": payment_request.order_id
        }
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating Stripe payment session: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error creating payment session: {str(e)}")

@router.get("/stripe/status/{session_id}")
async def get_stripe_payment_status(session_id: str):
    """Get Stripe payment status"""
    try:
        # Get payment transaction
        payment_transaction = await get_payment_transaction_by_session(session_id)
        if not payment_transaction:
            raise HTTPException(status_code=404, detail="Payment session not found")
        
        # Initialize Stripe checkout
        host_url = "https://your-domain.com"  # This will be replaced with actual domain
        webhook_url = f"{host_url}/api/payments/stripe/webhook"
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
        
        # Get checkout status from Stripe
        checkout_status: CheckoutStatusResponse = await stripe_checkout.get_checkout_status(session_id)
        
        # Update local payment transaction status
        update_data = {
            "status": "completed" if checkout_status.payment_status == "paid" else checkout_status.status,
            "payment_status": checkout_status.payment_status
        }
        
        await update_payment_transaction(session_id, update_data)
        
        # Update order status if payment is successful
        if checkout_status.payment_status == "paid":
            order_id = payment_transaction["order_id"]
            await update_order_status(order_id, "confirmed", "paid")
            logger.info(f"Order {order_id} confirmed - Payment successful")
        
        return PaymentStatusResponse(
            session_id=session_id,
            status=checkout_status.status,
            payment_status=checkout_status.payment_status,
            amount_total=checkout_status.amount_total / 100,  # Convert cents to dollars
            currency=checkout_status.currency,
            order_id=payment_transaction["order_id"]
        )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting payment status: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error getting payment status: {str(e)}")

@router.post("/stripe/webhook")
async def stripe_webhook(request: Request, stripe_signature: str = Header(None)):
    """Handle Stripe webhooks"""
    try:
        body = await request.body()
        
        # Initialize Stripe checkout
        host_url = str(request.base_url).rstrip('/')
        webhook_url = f"{host_url}/api/payments/stripe/webhook"
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
        
        # Handle webhook
        webhook_response = await stripe_checkout.handle_webhook(body, stripe_signature)
        
        # Process webhook events
        if webhook_response.event_type == "checkout.session.completed":
            session_id = webhook_response.session_id
            
            # Get payment transaction
            payment_transaction = await get_payment_transaction_by_session(session_id)
            
            if payment_transaction:
                # Update payment status
                await update_payment_transaction(session_id, {
                    "status": "completed",
                    "payment_status": webhook_response.payment_status
                })
                
                # Update order status
                order_id = payment_transaction["order_id"]
                if webhook_response.payment_status == "paid":
                    await update_order_status(order_id, "confirmed", "paid")
                    logger.info(f"Webhook: Order {order_id} confirmed via webhook")
        
        return {"status": "success"}
    
    except Exception as e:
        logger.error(f"Webhook error: {str(e)}")
        raise HTTPException(status_code=400, detail="Webhook processing failed")

@router.post("/create-payment-intent")
async def create_payment_intent(request: Request, payment_data: dict):
    """Create payment intent for order"""
    try:
        order_id = payment_data.get("order_id")
        payment_method = payment_data.get("payment_method", "stripe")
        return_url = payment_data.get("return_url")
        
        if not order_id:
            raise HTTPException(status_code=400, detail="Order ID is required")
        
        # Get order details
        order_data = await get_order_by_id(order_id)
        if not order_data:
            raise HTTPException(status_code=404, detail="Order not found")
        
        # Get base URL for redirects
        base_url = return_url or str(request.base_url).rstrip('/')
        
        if payment_method == "stripe":
            # Create Stripe payment session
            payment_request = PaymentCreateRequest(
                order_id=order_id,
                amount=float(order_data["total_amount"]),
                currency="USD",
                success_url=f"{base_url}/checkout/success",
                cancel_url=f"{base_url}/checkout/cancel"
            )
            
            return await create_stripe_payment_session(request, payment_request)
        
        else:
            raise HTTPException(status_code=400, detail="Unsupported payment method")
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating payment intent: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error creating payment intent: {str(e)}")

@router.get("/transaction/{session_id}")
async def get_payment_transaction(session_id: str):
    """Get payment transaction details"""
    try:
        transaction = await get_payment_transaction_by_session(session_id)
        
        if not transaction:
            raise HTTPException(status_code=404, detail="Payment transaction not found")
        
        # Remove MongoDB _id and sensitive data
        if "_id" in transaction:
            del transaction["_id"]
        
        return transaction
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching payment transaction: {str(e)}")

@router.post("/verify-payment")
async def verify_payment(session_id: str, order_id: str):
    """Verify payment completion"""
    try:
        # Get payment status
        payment_status_response = await get_stripe_payment_status(session_id)
        
        if payment_status_response.payment_status == "paid":
            return {
                "verified": True,
                "order_id": order_id,
                "session_id": session_id,
                "status": "paid",
                "message": "Payment verified successfully"
            }
        else:
            return {
                "verified": False,
                "order_id": order_id,
                "session_id": session_id,
                "status": payment_status_response.payment_status,
                "message": "Payment not completed"
            }
    
    except Exception as e:
        logger.error(f"Error verifying payment: {str(e)}")
        return {
            "verified": False,
            "order_id": order_id,
            "session_id": session_id,
            "status": "error",
            "message": f"Error verifying payment: {str(e)}"
        }