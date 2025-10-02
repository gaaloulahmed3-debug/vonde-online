from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase, AsyncIOMotorCollection
from typing import Optional, List, Dict, Any
from models import Product, Order, CartItemResponse, PaymentTransaction, StoreSettings
from datetime import datetime
import os
from dotenv import load_dotenv

load_dotenv()

class Database:
    client: Optional[AsyncIOMotorClient] = None
    database: Optional[AsyncIOMotorDatabase] = None

db = Database()

async def connect_to_mongo():
    """Create database connection"""
    db.client = AsyncIOMotorClient(os.getenv("MONGO_URL"))
    db.database = db.client[os.getenv("DB_NAME")]
    
    # Create indexes for better performance
    await create_indexes()
    
    # Initialize store settings if not exists
    await initialize_store_settings()

async def close_mongo_connection():
    """Close database connection"""
    if db.client:
        db.client.close()

def get_database() -> AsyncIOMotorDatabase:
    """Get database instance"""
    return db.database

# Collections
def get_products_collection() -> AsyncIOMotorCollection:
    return db.database.products

def get_orders_collection() -> AsyncIOMotorCollection:
    return db.database.orders

def get_cart_collection() -> AsyncIOMotorCollection:
    return db.database.cart_items

def get_payments_collection() -> AsyncIOMotorCollection:
    return db.database.payment_transactions

def get_store_settings_collection() -> AsyncIOMotorCollection:
    return db.database.store_settings

async def create_indexes():
    """Create database indexes for better performance"""
    products_collection = get_products_collection()
    orders_collection = get_orders_collection()
    cart_collection = get_cart_collection()
    payments_collection = get_payments_collection()
    
    # Products indexes
    await products_collection.create_index("category")
    await products_collection.create_index("featured")
    await products_collection.create_index([("name", "text"), ("name_ar", "text"), ("description", "text"), ("description_ar", "text")])
    
    # Orders indexes
    await orders_collection.create_index("order_number", unique=True)
    await orders_collection.create_index("customer_info.email")
    await orders_collection.create_index("status")
    await orders_collection.create_index("payment_status")
    await orders_collection.create_index("created_at")
    
    # Cart indexes
    await cart_collection.create_index([("session_id", 1), ("product_id", 1), ("size", 1), ("color", 1)], unique=True)
    await cart_collection.create_index("session_id")
    
    # Payments indexes
    await payments_collection.create_index("order_id")
    await payments_collection.create_index("session_id", unique=True)
    await payments_collection.create_index("status")

async def initialize_store_settings():
    """Initialize store settings if not exists"""
    settings_collection = get_store_settings_collection()
    
    # Check if settings exist
    existing_settings = await settings_collection.find_one({})
    
    if not existing_settings:
        # Create default store settings
        default_settings = StoreSettings()
        await settings_collection.insert_one(default_settings.dict())

# Helper functions for common database operations
async def get_next_product_id() -> int:
    """Get next available product ID"""
    products_collection = get_products_collection()
    
    # Find the highest ID
    highest = await products_collection.find_one({}, sort=[("id", -1)])
    
    if highest and "id" in highest:
        return highest["id"] + 1
    else:
        return 1

async def get_product_by_id(product_id: int) -> Optional[Dict[str, Any]]:
    """Get product by ID"""
    products_collection = get_products_collection()
    return await products_collection.find_one({"id": product_id})

async def get_products(
    category: Optional[str] = None,
    featured: Optional[bool] = None,
    skip: int = 0,
    limit: int = 100
) -> List[Dict[str, Any]]:
    """Get products with optional filtering"""
    products_collection = get_products_collection()
    
    filter_dict = {}
    if category and category != "all":
        filter_dict["category"] = category
    if featured is not None:
        filter_dict["featured"] = featured
    
    cursor = products_collection.find(filter_dict).skip(skip).limit(limit).sort("created_at", -1)
    return await cursor.to_list(length=limit)

async def create_product(product_data: Dict[str, Any]) -> Dict[str, Any]:
    """Create new product"""
    products_collection = get_products_collection()
    
    product_data["id"] = await get_next_product_id()
    product_data["created_at"] = datetime.utcnow()
    product_data["updated_at"] = datetime.utcnow()
    
    result = await products_collection.insert_one(product_data)
    
    # Return the created product
    return await products_collection.find_one({"_id": result.inserted_id})

async def update_product(product_id: int, update_data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """Update product"""
    products_collection = get_products_collection()
    
    update_data["updated_at"] = datetime.utcnow()
    
    result = await products_collection.update_one(
        {"id": product_id},
        {"$set": update_data}
    )
    
    if result.matched_count:
        return await products_collection.find_one({"id": product_id})
    return None

async def delete_product(product_id: int) -> bool:
    """Delete product"""
    products_collection = get_products_collection()
    
    result = await products_collection.delete_one({"id": product_id})
    return result.deleted_count > 0

async def get_cart_items(session_id: str) -> List[Dict[str, Any]]:
    """Get cart items for session"""
    cart_collection = get_cart_collection()
    
    cursor = cart_collection.find({"session_id": session_id}).sort("created_at", -1)
    return await cursor.to_list(length=None)

async def add_to_cart(session_id: str, product_id: int, size: str, color: str, quantity: int = 1) -> Dict[str, Any]:
    """Add item to cart"""
    cart_collection = get_cart_collection()
    
    # Check if item already exists
    existing_item = await cart_collection.find_one({
        "session_id": session_id,
        "product_id": product_id,
        "size": size,
        "color": color
    })
    
    if existing_item:
        # Update quantity
        new_quantity = existing_item["quantity"] + quantity
        await cart_collection.update_one(
            {"_id": existing_item["_id"]},
            {
                "$set": {
                    "quantity": new_quantity,
                    "updated_at": datetime.utcnow()
                }
            }
        )
        return await cart_collection.find_one({"_id": existing_item["_id"]})
    else:
        # Create new item
        cart_item = {
            "session_id": session_id,
            "product_id": product_id,
            "size": size,
            "color": color,
            "quantity": quantity,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        result = await cart_collection.insert_one(cart_item)
        return await cart_collection.find_one({"_id": result.inserted_id})

async def update_cart_item_quantity(session_id: str, product_id: int, size: str, color: str, quantity: int) -> Optional[Dict[str, Any]]:
    """Update cart item quantity"""
    cart_collection = get_cart_collection()
    
    if quantity <= 0:
        # Remove item
        await cart_collection.delete_one({
            "session_id": session_id,
            "product_id": product_id,
            "size": size,
            "color": color
        })
        return None
    else:
        # Update quantity
        result = await cart_collection.update_one(
            {
                "session_id": session_id,
                "product_id": product_id,
                "size": size,
                "color": color
            },
            {
                "$set": {
                    "quantity": quantity,
                    "updated_at": datetime.utcnow()
                }
            }
        )
        
        if result.matched_count:
            return await cart_collection.find_one({
                "session_id": session_id,
                "product_id": product_id,
                "size": size,
                "color": color
            })
        
        return None

async def remove_from_cart(session_id: str, product_id: int, size: str, color: str) -> bool:
    """Remove item from cart"""
    cart_collection = get_cart_collection()
    
    result = await cart_collection.delete_one({
        "session_id": session_id,
        "product_id": product_id,
        "size": size,
        "color": color
    })
    
    return result.deleted_count > 0

async def clear_cart(session_id: str) -> bool:
    """Clear all items from cart"""
    cart_collection = get_cart_collection()
    
    result = await cart_collection.delete_many({"session_id": session_id})
    return result.deleted_count > 0

async def create_order(order_data: Dict[str, Any]) -> Dict[str, Any]:
    """Create new order"""
    orders_collection = get_orders_collection()
    
    order_data["created_at"] = datetime.utcnow()
    order_data["updated_at"] = datetime.utcnow()
    
    result = await orders_collection.insert_one(order_data)
    return await orders_collection.find_one({"_id": result.inserted_id})

async def get_order_by_id(order_id: str) -> Optional[Dict[str, Any]]:
    """Get order by ID"""
    orders_collection = get_orders_collection()
    
    try:
        from bson import ObjectId
        return await orders_collection.find_one({"_id": ObjectId(order_id)})
    except:
        return None

async def get_order_by_number(order_number: str) -> Optional[Dict[str, Any]]:
    """Get order by order number"""
    orders_collection = get_orders_collection()
    return await orders_collection.find_one({"order_number": order_number})

async def update_order_status(order_id: str, status: str, payment_status: Optional[str] = None) -> Optional[Dict[str, Any]]:
    """Update order status"""
    orders_collection = get_orders_collection()
    
    update_data = {
        "status": status,
        "updated_at": datetime.utcnow()
    }
    
    if payment_status:
        update_data["payment_status"] = payment_status
    
    try:
        from bson import ObjectId
        result = await orders_collection.update_one(
            {"_id": ObjectId(order_id)},
            {"$set": update_data}
        )
        
        if result.matched_count:
            return await orders_collection.find_one({"_id": ObjectId(order_id)})
    except:
        pass
    
    return None

async def create_payment_transaction(transaction_data: Dict[str, Any]) -> Dict[str, Any]:
    """Create payment transaction record"""
    payments_collection = get_payments_collection()
    
    transaction_data["created_at"] = datetime.utcnow()
    transaction_data["updated_at"] = datetime.utcnow()
    
    result = await payments_collection.insert_one(transaction_data)
    return await payments_collection.find_one({"_id": result.inserted_id})

async def get_payment_transaction_by_session(session_id: str) -> Optional[Dict[str, Any]]:
    """Get payment transaction by session ID"""
    payments_collection = get_payments_collection()
    return await payments_collection.find_one({"session_id": session_id})

async def update_payment_transaction(session_id: str, update_data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """Update payment transaction"""
    payments_collection = get_payments_collection()
    
    update_data["updated_at"] = datetime.utcnow()
    
    result = await payments_collection.update_one(
        {"session_id": session_id},
        {"$set": update_data}
    )
    
    if result.matched_count:
        return await payments_collection.find_one({"session_id": session_id})
    return None