from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum
import uuid

class OrderStatus(str, Enum):
    pending = "pending"
    confirmed = "confirmed" 
    processing = "processing"
    shipped = "shipped"
    delivered = "delivered"
    cancelled = "cancelled"

class PaymentStatus(str, Enum):
    pending = "pending"
    paid = "paid"
    failed = "failed"
    refunded = "refunded"

class PaymentMethod(str, Enum):
    stripe = "stripe"
    paypal = "paypal"
    bank_transfer = "bank_transfer"

# Product Models
class Product(BaseModel):
    id: Optional[int] = None
    name: str
    name_ar: str
    price: float
    original_price: float
    category: str
    category_ar: str
    description: str
    description_ar: str
    images: List[str]
    sizes: List[str]
    colors: List[str]
    in_stock: bool = True
    featured: bool = False
    discount: Optional[int] = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class ProductCreate(BaseModel):
    name: str
    name_ar: str
    price: float
    original_price: float
    category: str
    category_ar: str
    description: str
    description_ar: str
    images: List[str]
    sizes: List[str]
    colors: List[str]
    in_stock: bool = True
    featured: bool = False

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    name_ar: Optional[str] = None
    price: Optional[float] = None
    original_price: Optional[float] = None
    category: Optional[str] = None
    category_ar: Optional[str] = None
    description: Optional[str] = None
    description_ar: Optional[str] = None
    images: Optional[List[str]] = None
    sizes: Optional[List[str]] = None
    colors: Optional[List[str]] = None
    in_stock: Optional[bool] = None
    featured: Optional[bool] = None

# Cart Models
class CartItem(BaseModel):
    product_id: int
    size: str
    color: str
    quantity: int = 1

class CartItemResponse(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    product_id: int
    product: Optional[Product] = None
    size: str
    color: str
    quantity: int
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class CartResponse(BaseModel):
    session_id: str
    items: List[CartItemResponse]
    total_items: int
    total_price: float

# Customer Models
class CustomerInfo(BaseModel):
    first_name: str
    last_name: str
    email: str
    phone: str

class ShippingAddress(BaseModel):
    address: str
    city: str
    postal_code: Optional[str] = None
    country: str = "السعودية"

# Order Models
class OrderItem(BaseModel):
    product_id: int
    product_name: str
    product_name_ar: str
    product_image: str
    size: str
    color: str
    quantity: int
    price: float
    total: float

class OrderCreate(BaseModel):
    customer_info: CustomerInfo
    shipping_address: ShippingAddress
    items: List[Dict[str, Any]]  # Will be converted to OrderItem
    payment_method: PaymentMethod = PaymentMethod.stripe
    notes: Optional[str] = None

class Order(BaseModel):
    id: Optional[str] = None
    order_number: str = Field(default_factory=lambda: f"HT{datetime.now().strftime('%Y%m%d')}{str(uuid.uuid4())[:6].upper()}")
    customer_info: CustomerInfo
    shipping_address: ShippingAddress
    items: List[OrderItem]
    subtotal: float
    tax_amount: float
    shipping_cost: float = 0.0
    total_amount: float
    status: OrderStatus = OrderStatus.pending
    payment_status: PaymentStatus = PaymentStatus.pending
    payment_method: PaymentMethod
    payment_session_id: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class OrderResponse(BaseModel):
    id: str
    order_number: str
    customer_info: CustomerInfo
    shipping_address: ShippingAddress
    items: List[OrderItem]
    subtotal: float
    tax_amount: float
    shipping_cost: float
    total_amount: float
    status: OrderStatus
    payment_status: PaymentStatus
    payment_method: PaymentMethod
    created_at: datetime
    estimated_delivery: str = "2-5 أيام عمل"

# Payment Models
class PaymentTransaction(BaseModel):
    id: Optional[str] = None
    order_id: str
    session_id: str
    payment_method: PaymentMethod
    amount: float
    currency: str = "USD"
    status: PaymentStatus = PaymentStatus.pending
    payment_intent_id: Optional[str] = None
    metadata: Dict[str, Any] = {}
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class PaymentIntentCreate(BaseModel):
    order_id: str
    amount: float
    currency: str = "USD"
    payment_method: PaymentMethod
    return_url: str

class PaymentIntentResponse(BaseModel):
    payment_url: str
    session_id: str
    order_id: str

# Store Settings Models
class StoreSettings(BaseModel):
    id: Optional[str] = None
    store_name: str = "hamza tiktok"
    store_name_ar: str = "حمزة تيك توك"
    description: str = "Modern and elegant clothing store"
    description_ar: str = "متجر الملابس العصرية والأنيقة"
    email: str = "info@hamzatiktok.com"
    phone: str = "+966501234567"
    address: str = "الرياض، المملكة العربية السعودية"
    currency: str = "USD"
    tax_rate: float = 0.15  # 15% tax
    free_shipping_threshold: float = 50.0
    shipping_cost: float = 5.0
    social_media: Dict[str, str] = {
        "tiktok": "@hamzatiktok",
        "instagram": "@hamzatiktok", 
        "snapchat": "@hamzatiktok"
    }
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

# Response Models
class MessageResponse(BaseModel):
    message: str
    success: bool = True

class ErrorResponse(BaseModel):
    error: str
    success: bool = False
    details: Optional[Dict[str, Any]] = None