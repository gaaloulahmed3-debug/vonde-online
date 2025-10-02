from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import jwt
import hashlib

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()
JWT_SECRET = os.environ.get('JWT_SECRET', 'hamza-tiktok-fallback-secret-key-change-in-production')

# Define Models
class Product(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    name_ar: str
    description: str
    description_ar: str
    price: float
    image_url: str
    category: str  # "men", "women", "kids"
    size: List[str] = ["S", "M", "L", "XL"]
    colors: List[str] = ["أسود", "أبيض", "أزرق"]
    in_stock: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductCreate(BaseModel):
    name: str
    name_ar: str
    description: str
    description_ar: str
    price: float
    image_url: str
    category: str
    size: Optional[List[str]] = ["S", "M", "L", "XL"]
    colors: Optional[List[str]] = ["أسود", "أبيض", "أزرق"]

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    email: str
    password_hash: str
    is_admin: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    username: str
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class CartItem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    product_id: str
    quantity: int = 1
    size: str
    color: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CartItemCreate(BaseModel):
    product_id: str
    quantity: int = 1
    size: str
    color: str

class StatusCheck(BaseModel):
    status: str
    message: str

# Utility functions
def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def create_jwt_token(user_id: str, is_admin: bool = False) -> str:
    payload = {
        "user_id": user_id,
        "is_admin": is_admin,
        "exp": datetime.now(timezone.utc).timestamp() + 86400  # 24 hours
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        user = await db.users.find_one({"id": payload["user_id"]})
        if not user:
            raise HTTPException(status_code=401, detail="Invalid token")
        return User(**user)
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hamza TikTok Store API is running"}

@api_router.post("/status", response_model=StatusCheck)
async def status_check():
    return StatusCheck(status="healthy", message="API is running properly")

# Product routes
@api_router.get("/products", response_model=List[Product])
async def get_products():
    products = await db.products.find().to_list(1000)
    return [Product(**product) for product in products]

@api_router.get("/products/{category}", response_model=List[Product])
async def get_products_by_category(category: str):
    products = await db.products.find({"category": category}).to_list(1000)
    return [Product(**product) for product in products]

@api_router.post("/products", response_model=Product)
async def create_product(product_data: ProductCreate, current_user: User = Depends(get_current_user)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    product = Product(**product_data.dict())
    await db.products.insert_one(product.dict())
    return product

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, current_user: User = Depends(get_current_user)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted successfully"}

# Auth routes
@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="User already exists")
    
    # Create user
    user = User(
        username=user_data.username,
        email=user_data.email,
        password_hash=hash_password(user_data.password)
    )
    await db.users.insert_one(user.dict())
    
    token = create_jwt_token(user.id, user.is_admin)
    return {"token": token, "user": {"id": user.id, "username": user.username, "email": user.email}}

@api_router.post("/auth/login")
async def login(login_data: UserLogin):
    user = await db.users.find_one({"email": login_data.email})
    if not user or user["password_hash"] != hash_password(login_data.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_jwt_token(user["id"], user["is_admin"])
    return {"token": token, "user": {"id": user["id"], "username": user["username"], "email": user["email"], "is_admin": user["is_admin"]}}

# Cart routes
@api_router.get("/cart", response_model=List[CartItem])
async def get_cart(current_user: User = Depends(get_current_user)):
    cart_items = await db.cart_items.find({"user_id": current_user.id}).to_list(1000)
    return [CartItem(**item) for item in cart_items]

@api_router.post("/cart", response_model=CartItem)
async def add_to_cart(cart_data: CartItemCreate, current_user: User = Depends(get_current_user)):
    cart_item = CartItem(
        user_id=current_user.id,
        **cart_data.dict()
    )
    await db.cart_items.insert_one(cart_item.dict())
    return cart_item

@api_router.delete("/cart/{item_id}")
async def remove_from_cart(item_id: str, current_user: User = Depends(get_current_user)):
    result = await db.cart_items.delete_one({"id": item_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Cart item not found")
    return {"message": "Item removed from cart"}

# Initialize sample products and admin user
@api_router.post("/init-products")
async def init_sample_products():
    # Create admin user if not exists
    admin_email = "admin@hamza-tiktok.com"
    existing_admin = await db.users.find_one({"email": admin_email})
    
    if not existing_admin:
        admin_user = User(
            username="admin",
            email=admin_email,
            password_hash=hash_password("admin123"),
            is_admin=True
        )
        await db.users.insert_one(admin_user.dict())

    # Create sample products
    sample_products = [
        {
            "name": "Premium Cotton T-Shirt",
            "name_ar": "قميص قطني مميز",
            "description": "High quality cotton t-shirt for casual wear, comfortable and stylish",
            "description_ar": "قميص قطني عالي الجودة للارتداء اليومي، مريح وأنيق",
            "price": 45.0,
            "image_url": "https://images.unsplash.com/photo-1562157873-818bc0726f68?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NjZ8MHwxfHNlYXJjaHwxfHx0cmVuZHklMjBhcHBhcmVsfGVufDB8fHx8MTc1OTQxOTEyNnww&ixlib=rb-4.1.0&q=85",
            "category": "men",
            "size": ["S", "M", "L", "XL", "XXL"],
            "colors": ["أسود", "أبيض", "رمادي", "كحلي"]
        },
        {
            "name": "Classic Denim Jeans",
            "name_ar": "بنطال جينز كلاسيكي",
            "description": "Premium denim jeans with comfortable fit and modern design",
            "description_ar": "بنطال جينز مميز بقصة مريحة وتصميم عصري",
            "price": 85.0,
            "image_url": "https://images.unsplash.com/photo-1546213290-e1b492ab3eee?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzV8MHwxfHNlYXJjaHwyfHxmYXNoaW9uJTIwc3RvcmV8ZW58MHx8fHwxNzU5NDE5MTEzfDA&ixlib=rb-4.1.0&q=85",
            "category": "men",
            "size": ["28", "30", "32", "34", "36"],
            "colors": ["أزرق فاتح", "أزرق غامق", "أسود"]
        },
        {
            "name": "Elegant Evening Dress",
            "name_ar": "فستان سهرة أنيق",
            "description": "Beautiful evening dress perfect for special occasions and parties",
            "description_ar": "فستان سهرة جميل مثالي للمناسبات الخاصة والحفلات",
            "price": 120.0,
            "image_url": "https://images.unsplash.com/photo-1532453288672-3a27e9be9efd?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzV8MHwxfHNlYXJjaHwzfHxmYXNoaW9uJTIwc3RvcmV8ZW58MHx8fHwxNzU5NDE5MTEzfDA&ixlib=rb-4.1.0&q=85",
            "category": "women",
            "size": ["XS", "S", "M", "L", "XL"],
            "colors": ["أسود", "أحمر", "أزرق كحلي", "زمردي"]
        },
        {
            "name": "Casual Blouse",
            "name_ar": "بلوزة كاجوال",
            "description": "Comfortable and stylish blouse for everyday wear",
            "description_ar": "بلوزة مريحة وأنيقة للارتداء اليومي",
            "price": 65.0,
            "image_url": "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzV8MHwxfHNlYXJjaHw0fHxmYXNoaW9uJTIwc3RvcmV8ZW58MHx8fHwxNzU5NDE5MTEzfDA&ixlib=rb-4.1.0&q=85",
            "category": "women",
            "size": ["XS", "S", "M", "L", "XL"],
            "colors": ["أبيض", "وردي", "بيج", "أزرق فاتح"]
        },
        {
            "name": "Kids Colorful T-Shirt",
            "name_ar": "قميص ملون للأطفال",
            "description": "Fun and colorful t-shirt perfect for active kids",
            "description_ar": "قميص ممتع وملون مثالي للأطفال النشطين",
            "price": 30.0,
            "image_url": "https://images.unsplash.com/photo-1609709295948-17d77cb2a69b?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHwzfHxjbG90aGluZyUyMGNvbGxlY3Rpb258ZW58MHx8fHwxNzU5NDE5MTE5fDA&ixlib=rb-4.1.0&q=85",
            "category": "kids",
            "size": ["2-3 سنة", "4-5 سنة", "6-7 سنة", "8-9 سنة", "10-11 سنة"],
            "colors": ["أحمر", "أزرق", "أخضر", "أصفر", "وردي"]
        },
        {
            "name": "Kids Casual Pants",
            "name_ar": "بنطال كاجوال للأطفال",
            "description": "Comfortable pants for kids' daily activities and play",
            "description_ar": "بنطال مريح لأنشطة الأطفال اليومية واللعب",
            "price": 40.0,
            "image_url": "https://images.unsplash.com/photo-1711736946509-c1134347d958?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHwxfHxjbG90aGluZyUyMGNvbGxlY3Rpb258ZW58MHx8fHwxNzU5NDE5MTE5fDA&ixlib=rb-4.1.0&q=85",
            "category": "kids",
            "size": ["2-3 سنة", "4-5 سنة", "6-7 سنة", "8-9 سنة", "10-11 سنة"],
            "colors": ["كحلي", "رمادي", "بني", "أسود"]
        }
    ]
    
    # Check if products already exist to avoid duplicates
    existing_count = await db.products.count_documents({})
    if existing_count == 0:
        for product_data in sample_products:
            product = Product(**product_data)
            await db.products.insert_one(product.dict())
    
    return {"message": f"Sample data initialized successfully - {len(sample_products)} products created, admin user created"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()