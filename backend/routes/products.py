from fastapi import APIRouter, HTTPException, Query, Path
from typing import Optional, List
from models import Product, ProductCreate, ProductUpdate, MessageResponse
from database import (
    get_product_by_id,
    get_products,
    create_product,
    update_product,
    delete_product
)

router = APIRouter(prefix="/api/products", tags=["products"])

@router.get("/", response_model=List[Product])
async def get_all_products(
    category: Optional[str] = Query(None, description="Filter by category"),
    featured: Optional[bool] = Query(None, description="Filter by featured products"),
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(20, ge=1, le=100, description="Items per page")
):
    """Get all products with optional filtering"""
    skip = (page - 1) * limit
    
    try:
        products_data = await get_products(
            category=category,
            featured=featured,
            skip=skip,
            limit=limit
        )
        
        products = []
        for product_data in products_data:
            # Convert MongoDB document to Product model
            if "_id" in product_data:
                del product_data["_id"]
            
            # Calculate discount if needed
            if product_data.get("original_price", 0) > product_data.get("price", 0):
                discount = round(((product_data["original_price"] - product_data["price"]) / product_data["original_price"]) * 100)
                product_data["discount"] = discount
            
            products.append(Product(**product_data))
        
        return products
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching products: {str(e)}")

@router.get("/{product_id}", response_model=Product)
async def get_product(
    product_id: int = Path(..., description="Product ID")
):
    """Get a specific product by ID"""
    try:
        product_data = await get_product_by_id(product_id)
        
        if not product_data:
            raise HTTPException(status_code=404, detail="Product not found")
        
        # Remove MongoDB _id
        if "_id" in product_data:
            del product_data["_id"]
        
        # Calculate discount if needed
        if product_data.get("original_price", 0) > product_data.get("price", 0):
            discount = round(((product_data["original_price"] - product_data["price"]) / product_data["original_price"]) * 100)
            product_data["discount"] = discount
        
        return Product(**product_data)
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching product: {str(e)}")

@router.post("/", response_model=Product)
async def create_new_product(product: ProductCreate):
    """Create a new product (Admin only)"""
    try:
        product_data = product.dict()
        
        # Calculate discount
        if product_data["original_price"] > product_data["price"]:
            discount = round(((product_data["original_price"] - product_data["price"]) / product_data["original_price"]) * 100)
            product_data["discount"] = discount
        
        created_product = await create_product(product_data)
        
        if "_id" in created_product:
            del created_product["_id"]
        
        return Product(**created_product)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating product: {str(e)}")

@router.put("/{product_id}", response_model=Product)
async def update_existing_product(
    product_id: int = Path(..., description="Product ID"),
    product_update: ProductUpdate = None
):
    """Update a product (Admin only)"""
    try:
        # Check if product exists
        existing_product = await get_product_by_id(product_id)
        if not existing_product:
            raise HTTPException(status_code=404, detail="Product not found")
        
        # Prepare update data
        update_data = {}
        for field, value in product_update.dict(exclude_unset=True).items():
            if value is not None:
                update_data[field] = value
        
        # Calculate discount if prices are updated
        if "price" in update_data or "original_price" in update_data:
            price = update_data.get("price", existing_product["price"])
            original_price = update_data.get("original_price", existing_product["original_price"])
            
            if original_price > price:
                discount = round(((original_price - price) / original_price) * 100)
                update_data["discount"] = discount
            else:
                update_data["discount"] = 0
        
        updated_product = await update_product(product_id, update_data)
        
        if not updated_product:
            raise HTTPException(status_code=404, detail="Product not found")
        
        if "_id" in updated_product:
            del updated_product["_id"]
        
        return Product(**updated_product)
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating product: {str(e)}")

@router.delete("/{product_id}", response_model=MessageResponse)
async def delete_existing_product(
    product_id: int = Path(..., description="Product ID")
):
    """Delete a product (Admin only)"""
    try:
        # Check if product exists
        existing_product = await get_product_by_id(product_id)
        if not existing_product:
            raise HTTPException(status_code=404, detail="Product not found")
        
        success = await delete_product(product_id)
        
        if not success:
            raise HTTPException(status_code=404, detail="Product not found")
        
        return MessageResponse(message=f"Product {product_id} deleted successfully")
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting product: {str(e)}")

@router.get("/category/{category}", response_model=List[Product])
async def get_products_by_category(
    category: str = Path(..., description="Product category"),
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(20, ge=1, le=100, description="Items per page")
):
    """Get products by category"""
    skip = (page - 1) * limit
    
    try:
        products_data = await get_products(
            category=category,
            skip=skip,
            limit=limit
        )
        
        products = []
        for product_data in products_data:
            # Convert MongoDB document to Product model
            if "_id" in product_data:
                del product_data["_id"]
            
            # Calculate discount if needed
            if product_data.get("original_price", 0) > product_data.get("price", 0):
                discount = round(((product_data["original_price"] - product_data["price"]) / product_data["original_price"]) * 100)
                product_data["discount"] = discount
            
            products.append(Product(**product_data))
        
        return products
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching products by category: {str(e)}")

@router.get("/featured/list", response_model=List[Product])
async def get_featured_products(
    limit: int = Query(6, ge=1, le=20, description="Number of featured products")
):
    """Get featured products"""
    try:
        products_data = await get_products(
            featured=True,
            skip=0,
            limit=limit
        )
        
        products = []
        for product_data in products_data:
            # Convert MongoDB document to Product model
            if "_id" in product_data:
                del product_data["_id"]
            
            # Calculate discount if needed
            if product_data.get("original_price", 0) > product_data.get("price", 0):
                discount = round(((product_data["original_price"] - product_data["price"]) / product_data["original_price"]) * 100)
                product_data["discount"] = discount
            
            products.append(Product(**product_data))
        
        return products
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching featured products: {str(e)}")