from fastapi import APIRouter, HTTPException, Query, Path
from typing import List
from models import CartItem, CartItemResponse, CartResponse, Product, MessageResponse
from database import (
    get_cart_items,
    add_to_cart,
    update_cart_item_quantity,
    remove_from_cart,
    clear_cart,
    get_product_by_id
)

router = APIRouter(prefix="/api/cart", tags=["cart"])

@router.get("/{session_id}", response_model=CartResponse)
async def get_cart(
    session_id: str = Path(..., description="Session ID")
):
    """Get cart items for a session"""
    try:
        cart_items_data = await get_cart_items(session_id)
        
        cart_items = []
        total_items = 0
        total_price = 0.0
        
        for item_data in cart_items_data:
            # Get product details
            product_data = await get_product_by_id(item_data["product_id"])
            
            if product_data:
                # Remove MongoDB _id
                if "_id" in product_data:
                    del product_data["_id"]
                
                product = Product(**product_data)
                
                # Create cart item response
                cart_item = CartItemResponse(
                    id=str(item_data["_id"]),
                    session_id=item_data["session_id"],
                    product_id=item_data["product_id"],
                    product=product,
                    size=item_data["size"],
                    color=item_data["color"],
                    quantity=item_data["quantity"],
                    created_at=item_data["created_at"],
                    updated_at=item_data["updated_at"]
                )
                
                cart_items.append(cart_item)
                total_items += item_data["quantity"]
                total_price += product.price * item_data["quantity"]
        
        return CartResponse(
            session_id=session_id,
            items=cart_items,
            total_items=total_items,
            total_price=round(total_price, 2)
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching cart: {str(e)}")

@router.post("/add", response_model=MessageResponse)
async def add_item_to_cart(cart_item: CartItem, session_id: str = Query(..., description="Session ID")):
    """Add item to cart"""
    try:
        # Check if product exists
        product = await get_product_by_id(cart_item.product_id)
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        
        # Check if product is in stock
        if not product.get("in_stock", False):
            raise HTTPException(status_code=400, detail="Product is out of stock")
        
        # Validate size and color
        if cart_item.size not in product.get("sizes", []):
            raise HTTPException(status_code=400, detail="Invalid size selected")
        
        if cart_item.color not in product.get("colors", []):
            raise HTTPException(status_code=400, detail="Invalid color selected")
        
        # Add to cart
        await add_to_cart(
            session_id=session_id,
            product_id=cart_item.product_id,
            size=cart_item.size,
            color=cart_item.color,
            quantity=cart_item.quantity
        )
        
        return MessageResponse(message="Item added to cart successfully")
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error adding item to cart: {str(e)}")

@router.put("/update", response_model=MessageResponse)
async def update_cart_item(
    session_id: str = Query(..., description="Session ID"),
    product_id: int = Query(..., description="Product ID"),
    size: str = Query(..., description="Product size"),
    color: str = Query(..., description="Product color"),
    quantity: int = Query(..., ge=0, description="New quantity")
):
    """Update cart item quantity"""
    try:
        result = await update_cart_item_quantity(session_id, product_id, size, color, quantity)
        
        if quantity == 0:
            return MessageResponse(message="Item removed from cart successfully")
        elif result:
            return MessageResponse(message="Cart item updated successfully")
        else:
            raise HTTPException(status_code=404, detail="Cart item not found")
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating cart item: {str(e)}")

@router.delete("/remove", response_model=MessageResponse)
async def remove_item_from_cart(
    session_id: str = Query(..., description="Session ID"),
    product_id: int = Query(..., description="Product ID"),
    size: str = Query(..., description="Product size"),
    color: str = Query(..., description="Product color")
):
    """Remove item from cart"""
    try:
        success = await remove_from_cart(session_id, product_id, size, color)
        
        if success:
            return MessageResponse(message="Item removed from cart successfully")
        else:
            raise HTTPException(status_code=404, detail="Cart item not found")
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error removing item from cart: {str(e)}")

@router.delete("/clear/{session_id}", response_model=MessageResponse)
async def clear_session_cart(
    session_id: str = Path(..., description="Session ID")
):
    """Clear all items from cart"""
    try:
        success = await clear_cart(session_id)
        
        return MessageResponse(message=f"Cart cleared successfully. Removed {success} items" if success else "Cart was already empty")
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error clearing cart: {str(e)}")

@router.get("/{session_id}/count")
async def get_cart_count(
    session_id: str = Path(..., description="Session ID")
):
    """Get total item count in cart"""
    try:
        cart_items_data = await get_cart_items(session_id)
        
        total_items = sum(item["quantity"] for item in cart_items_data)
        
        return {"session_id": session_id, "total_items": total_items}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting cart count: {str(e)}")