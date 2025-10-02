"""
Seed data script to populate the database with initial products
"""

import asyncio
from database import connect_to_mongo, close_mongo_connection, create_product
from datetime import datetime

# Product data from frontend mock.js
SEED_PRODUCTS = [
    {
        "name": "Classic White Shirt",
        "name_ar": "قميص كلاسيكي أبيض",
        "price": 89.99,
        "original_price": 129.99,
        "category": "men",
        "category_ar": "رجالي",
        "description": "Classic shirt made from premium cotton, suitable for formal and casual occasions",
        "description_ar": "قميص كلاسيكي مصنوع من القطن الفاخر، مناسب للمناسبات الرسمية والكاجوال",
        "images": [
            "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
        ],
        "sizes": ["S", "M", "L", "XL", "XXL"],
        "colors": ["أبيض", "أزرق", "رمادي"],
        "in_stock": True,
        "featured": True
    },
    {
        "name": "Elegant Black Dress",
        "name_ar": "فستان أنيق أسود",
        "price": 149.99,
        "original_price": 199.99,
        "category": "women",
        "category_ar": "نسائي",
        "description": "Elegant black dress perfect for special occasions and evenings",
        "description_ar": "فستان أسود أنيق مثالي للمناسبات الخاصة والسهرات",
        "images": [
            "https://images.unsplash.com/photo-1595777457583-95e059d581b8?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
        ],
        "sizes": ["XS", "S", "M", "L", "XL"],
        "colors": ["أسود", "أزرق داكن", "بني"],
        "in_stock": True,
        "featured": True
    },
    {
        "name": "Luxury Winter Jacket",
        "name_ar": "جاكيت شتوي فاخر",
        "price": 299.99,
        "original_price": 399.99,
        "category": "men",
        "category_ar": "رجالي",
        "description": "Luxury winter jacket waterproof and lined with natural fur",
        "description_ar": "جاكيت شتوي فاخر مقاوم للماء ومبطن بالفرو الطبيعي",
        "images": [
            "https://images.unsplash.com/photo-1544966503-7cc5ac882d5b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            "https://images.unsplash.com/photo-1551047866-7848bd345c38?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
        ],
        "sizes": ["M", "L", "XL", "XXL"],
        "colors": ["أسود", "كحلي", "بني"],
        "in_stock": True,
        "featured": False
    },
    {
        "name": "Soft Women's Blouse",
        "name_ar": "بلوزة نسائية ناعمة",
        "price": 79.99,
        "original_price": 99.99,
        "category": "women",
        "category_ar": "نسائي",
        "description": "Soft women's blouse made from natural silk",
        "description_ar": "بلوزة نسائية ناعمة مصنوعة من الحرير الطبيعي",
        "images": [
            "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            "https://images.unsplash.com/photo-1582142306909-195724d33de0?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
        ],
        "sizes": ["XS", "S", "M", "L"],
        "colors": ["وردي", "أبيض", "بيج"],
        "in_stock": True,
        "featured": True
    },
    {
        "name": "Men's Blue Jeans",
        "name_ar": "جينز رجالي أزرق",
        "price": 119.99,
        "original_price": 149.99,
        "category": "men",
        "category_ar": "رجالي",
        "description": "Comfortable men's jeans made from high-quality cotton",
        "description_ar": "جينز رجالي مريح من القطن عالي الجودة",
        "images": [
            "https://images.unsplash.com/photo-1542272604-787c3835535d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            "https://images.unsplash.com/photo-1506629905607-c52b2b2b3999?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
        ],
        "sizes": ["30", "32", "34", "36", "38"],
        "colors": ["أزرق", "أسود", "رمادي"],
        "in_stock": True,
        "featured": False
    },
    {
        "name": "Elegant Short Skirt",
        "name_ar": "تنورة أنيقة قصيرة",
        "price": 69.99,
        "original_price": 89.99,
        "category": "women",
        "category_ar": "نسائي",
        "description": "Elegant short skirt suitable for summer",
        "description_ar": "تنورة أنيقة قصيرة مناسبة للصيف",
        "images": [
            "https://images.unsplash.com/photo-1583496661160-fb5886a13d27?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            "https://images.unsplash.com/photo-1582142306909-195724d33de0?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
        ],
        "sizes": ["XS", "S", "M", "L"],
        "colors": ["أحمر", "أزرق", "أخضر"],
        "in_stock": True,
        "featured": True
    },
    {
        "name": "Cotton T-Shirt",
        "name_ar": "تيشيرت قطني",
        "price": 29.99,
        "original_price": 39.99,
        "category": "men",
        "category_ar": "رجالي",
        "description": "Comfortable cotton t-shirt for everyday wear",
        "description_ar": "تيشيرت قطني مريح للاستخدام اليومي",
        "images": [
            "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            "https://images.unsplash.com/photo-1562157873-818bc0726f68?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
        ],
        "sizes": ["S", "M", "L", "XL", "XXL"],
        "colors": ["أبيض", "أسود", "رمادي", "أحمر"],
        "in_stock": True,
        "featured": False
    },
    {
        "name": "Summer Sundress",
        "name_ar": "فستان صيفي",
        "price": 89.99,
        "original_price": 119.99,
        "category": "women",
        "category_ar": "نسائي",
        "description": "Light and breezy sundress perfect for summer days",
        "description_ar": "فستان صيفي خفيف ومريح مثالي لأيام الصيف",
        "images": [
            "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
        ],
        "sizes": ["XS", "S", "M", "L", "XL"],
        "colors": ["أصفر", "وردي", "أزرق فاتح"],
        "in_stock": True,
        "featured": True
    }
]

async def seed_products():
    """Seed the database with initial products"""
    print("Connecting to database...")
    await connect_to_mongo()
    
    print("Seeding products...")
    
    for i, product_data in enumerate(SEED_PRODUCTS):
        try:
            # Calculate discount
            if product_data["original_price"] > product_data["price"]:
                discount = round(((product_data["original_price"] - product_data["price"]) / product_data["original_price"]) * 100)
                product_data["discount"] = discount
            else:
                product_data["discount"] = 0
            
            created_product = await create_product(product_data)
            print(f"✅ Created product {i+1}/{len(SEED_PRODUCTS)}: {product_data['name']}")
            
        except Exception as e:
            print(f"❌ Error creating product {product_data['name']}: {str(e)}")
    
    print("Seeding completed!")
    await close_mongo_connection()

if __name__ == "__main__":
    asyncio.run(seed_products())