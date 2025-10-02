from fastapi import APIRouter, HTTPException, Path, Query
from typing import List, Optional
from models import (
    OrderCreate, Order, OrderResponse, OrderItem, OrderStatus, PaymentStatus, 
    MessageResponse, StoreSettings
)
from database import (
    create_order,
    get_order_by_id,
    get_order_by_number,
    update_order_status,
    get_product_by_id,
    get_cart_items,
    clear_cart,
    get_store_settings_collection
)
from datetime import datetime
import logging

router = APIRouter(prefix="/api/orders", tags=["orders"])

logger = logging.getLogger(__name__)

async def get_store_settings() -> dict:
    """Get store settings"""
    settings_collection = get_store_settings_collection()
    settings = await settings_collection.find_one({})
    
    if not settings:
        # Return default settings
        default_settings = StoreSettings()
        return default_settings.dict()
    
    return settings

async def calculate_order_totals(items: List[OrderItem], store_settings: dict) -> dict:
    """Calculate order totals including tax and shipping"""
    subtotal = sum(item.total for item in items)
    
    # Calculate tax
    tax_rate = store_settings.get("tax_rate", 0.15)
    tax_amount = subtotal * tax_rate
    
    # Calculate shipping
    free_shipping_threshold = store_settings.get("free_shipping_threshold", 50.0)
    shipping_cost = 0.0 if subtotal >= free_shipping_threshold else store_settings.get("shipping_cost", 5.0)
    
    total_amount = subtotal + tax_amount + shipping_cost
    
    return {
        "subtotal": round(subtotal, 2),
        "tax_amount": round(tax_amount, 2),
        "shipping_cost": round(shipping_cost, 2),
        "total_amount": round(total_amount, 2)
    }

@router.post("/", response_model=OrderResponse)
async def create_new_order(order_data: OrderCreate):
    """Create a new order"""
    try:
        # Get store settings
        store_settings = await get_store_settings()
        
        # Convert cart items to order items
        order_items = []
        
        for item_data in order_data.items:
            # Get product details
            product_data = await get_product_by_id(item_data["product_id"])
            
            if not product_data:
                raise HTTPException(status_code=404, detail=f"Product {item_data['product_id']} not found")
            
            if not product_data.get("in_stock", False):
                raise HTTPException(status_code=400, detail=f"Product {product_data['name']} is out of stock")
            
            # Create order item
            order_item = OrderItem(
                product_id=item_data["product_id"],
                product_name=product_data["name"],
                product_name_ar=product_data["name_ar"],
                product_image=product_data["images"][0] if product_data["images"] else "",
                size=item_data["size"],
                color=item_data["color"],
                quantity=item_data["quantity"],
                price=product_data["price"],
                total=round(product_data["price"] * item_data["quantity"], 2)
            )
            
            order_items.append(order_item)
        
        # Calculate totals
        totals = await calculate_order_totals(order_items, store_settings)
        
        # Create order object
        order = Order(
            customer_info=order_data.customer_info,
            shipping_address=order_data.shipping_address,
            items=order_items,
            subtotal=totals["subtotal"],
            tax_amount=totals["tax_amount"],
            shipping_cost=totals["shipping_cost"],
            total_amount=totals["total_amount"],
            status=OrderStatus.pending,
            payment_status=PaymentStatus.pending,
            payment_method=order_data.payment_method,
            notes=order_data.notes
        )
        
        # Save to database
        order_dict = order.dict()
        created_order = await create_order(order_dict)
        
        # Convert to response format
        order_response = OrderResponse(
            id=str(created_order["_id"]),
            order_number=created_order["order_number"],
            customer_info=order.customer_info,
            shipping_address=order.shipping_address,
            items=order.items,
            subtotal=order.subtotal,
            tax_amount=order.tax_amount,
            shipping_cost=order.shipping_cost,
            total_amount=order.total_amount,
            status=order.status,
            payment_status=order.payment_status,
            payment_method=order.payment_method,
            created_at=created_order["created_at"]
        )
        
        logger.info(f"Order created: {order.order_number}")
        return order_response
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating order: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error creating order: {str(e)}")

@router.get("/{order_id}", response_model=OrderResponse)
async def get_order(
    order_id: str = Path(..., description="Order ID")
):
    """Get order by ID"""
    try:
        order_data = await get_order_by_id(order_id)
        
        if not order_data:
            raise HTTPException(status_code=404, detail="Order not found")
        
        # Convert to response format
        order_response = OrderResponse(
            id=str(order_data["_id"]),
            order_number=order_data["order_number"],
            customer_info=order_data["customer_info"],
            shipping_address=order_data["shipping_address"],
            items=order_data["items"],
            subtotal=order_data["subtotal"],
            tax_amount=order_data["tax_amount"],
            shipping_cost=order_data["shipping_cost"],
            total_amount=order_data["total_amount"],
            status=order_data["status"],
            payment_status=order_data["payment_status"],
            payment_method=order_data["payment_method"],
            created_at=order_data["created_at"]
        )
        
        return order_response
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching order: {str(e)}")

@router.get("/number/{order_number}", response_model=OrderResponse)
async def get_order_by_order_number(
    order_number: str = Path(..., description="Order number")
):
    """Get order by order number"""
    try:
        order_data = await get_order_by_number(order_number)
        
        if not order_data:
            raise HTTPException(status_code=404, detail="Order not found")
        
        # Convert to response format
        order_response = OrderResponse(
            id=str(order_data["_id"]),
            order_number=order_data["order_number"],
            customer_info=order_data["customer_info"],
            shipping_address=order_data["shipping_address"],
            items=order_data["items"],
            subtotal=order_data["subtotal"],
            tax_amount=order_data["tax_amount"],
            shipping_cost=order_data["shipping_cost"],
            total_amount=order_data["total_amount"],
            status=order_data["status"],
            payment_status=order_data["payment_status"],
            payment_method=order_data["payment_method"],
            created_at=order_data["created_at"]
        )
        
        return order_response
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching order: {str(e)}")

@router.put("/{order_id}/status", response_model=MessageResponse)
async def update_order_status_endpoint(
    order_id: str = Path(..., description="Order ID"),
    status: OrderStatus = Query(..., description="New order status"),
    payment_status: Optional[PaymentStatus] = Query(None, description="New payment status")
):
    """Update order status"""
    try:
        updated_order = await update_order_status(order_id, status.value, payment_status.value if payment_status else None)
        
        if not updated_order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        logger.info(f"Order {updated_order['order_number']} status updated to {status}")
        return MessageResponse(message=f"Order status updated to {status}")
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating order status: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error updating order status: {str(e)}")

@router.post("/from-cart/{session_id}", response_model=OrderResponse)
async def create_order_from_cart(
    session_id: str = Path(..., description="Session ID"),
    order_data: OrderCreate = None
):
    """Create order from cart items"""
    try:
        # Get cart items
        cart_items_data = await get_cart_items(session_id)
        
        if not cart_items_data:
            raise HTTPException(status_code=400, detail="Cart is empty")
        
        # Convert cart items to order items format
        items = []
        for cart_item in cart_items_data:
            items.append({
                "product_id": cart_item["product_id"],
                "size": cart_item["size"],
                "color": cart_item["color"],
                "quantity": cart_item["quantity"]
            })
        
        # Create order data with cart items
        order_create_data = OrderCreate(
            customer_info=order_data.customer_info,
            shipping_address=order_data.shipping_address,
            items=items,
            payment_method=order_data.payment_method,
            notes=order_data.notes
        )
        
        # Create the order
        order_response = await create_new_order(order_create_data)
        
        # Clear the cart after successful order creation
        await clear_cart(session_id)
        
        return order_response
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating order from cart: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error creating order from cart: {str(e)}")