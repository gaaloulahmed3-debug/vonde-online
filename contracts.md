# متجر hamza tiktok - عقود التكامل API

## نظرة عامة
تم إنشاء متجر الملابس الاحترافي "hamza tiktok" مع واجهة مستخدم كاملة. يحتاج الآن للتكامل مع الباك إند لإدارة البيانات الفعلية ونظام الدفع.

## البيانات المؤقتة الحالية (Mock Data)
تقع في: `/app/frontend/src/mock.js`

### المنتجات المؤقتة:
- 6 منتجات تجريبية مع صور من Unsplash
- تصنيفات: رجالي، نسائي، أطفال، إكسسوارات
- مقاسات وألوان مختلفة
- أسعار مع خصومات

### بيانات المتجر:
- معلومات الاتصال والعنوان
- روابط وسائل التواصل الاجتماعي

## APIs المطلوبة

### 1. إدارة المنتجات
**Base URL:** `/api/products`

#### GET /api/products
- جلب جميع المنتجات مع إمكانية التصفية
- معاملات: `category`, `page`, `limit`, `featured`
- يحل محل: `mockProducts` في mock.js

#### GET /api/products/:id
- جلب منتج محدد بالتفصيل
- يحل محل: العثور على منتج في mockProducts

#### POST/PUT/DELETE /api/products
- إدارة المنتجات (للآدمن فقط)

### 2. إدارة السلة
**Base URL:** `/api/cart`

#### GET /api/cart/:sessionId
- جلب محتويات السلة لجلسة محددة

#### POST /api/cart/add
- إضافة منتج للسلة
```json
{
  "sessionId": "string",
  "productId": "number", 
  "size": "string",
  "color": "string",
  "quantity": "number"
}
```

#### PUT /api/cart/update
- تحديث كمية منتج في السلة

#### DELETE /api/cart/remove
- إزالة منتج من السلة

### 3. إدارة الطلبات
**Base URL:** `/api/orders`

#### POST /api/orders
- إنشاء طلب جديد
```json
{
  "customerInfo": {
    "firstName": "string",
    "lastName": "string", 
    "email": "string",
    "phone": "string"
  },
  "shippingAddress": {
    "address": "string",
    "city": "string",
    "postalCode": "string", 
    "country": "string"
  },
  "items": [
    {
      "productId": "number",
      "quantity": "number",
      "size": "string", 
      "color": "string",
      "price": "number"
    }
  ],
  "paymentInfo": {
    "method": "string",
    "amount": "number"
  }
}
```

#### GET /api/orders/:orderId
- تتبع حالة الطلب

### 4. نظام الدفع
**Base URL:** `/api/payments`

#### POST /api/payments/process
- معالجة الدفع (Stripe/PayPال)
```json
{
  "amount": "number",
  "currency": "string",
  "paymentMethod": "string", 
  "customerInfo": "object",
  "orderId": "string"
}
```

## نماذج قاعدة البيانات

### Product Model
```python
class Product:
    id: int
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
    in_stock: bool
    featured: bool
    created_at: datetime
    updated_at: datetime
```

### Order Model  
```python
class Order:
    id: int
    order_number: str
    customer_info: dict
    shipping_address: dict  
    items: List[dict]
    total_amount: float
    status: str  # pending, confirmed, shipped, delivered
    payment_status: str  # pending, paid, failed
    created_at: datetime
    updated_at: datetime
```

### Cart Model
```python
class Cart:
    id: int
    session_id: str
    product_id: int
    size: str
    color: str  
    quantity: int
    created_at: datetime
    updated_at: datetime
```

## خطة التكامل

### المرحلة 1: إعداد قاعدة البيانات
1. إنشاء نماذج MongoDB للمنتجات والطلبات والسلة
2. إضافة بيانات المنتجات التجريبية لقاعدة البيانات
3. إعداد endpoints الأساسية

### المرحلة 2: تكامل الواجهة الأمامية  
1. استبدال البيانات المؤقتة بـ API calls
2. إدارة حالة التحميل والأخطاء
3. تحديث CartContext لاستخدام Backend APIs

### المرحلة 3: نظام الدفع
1. تكامل Stripe أو بوابة دفع أخرى
2. معالجة حالات الدفع المختلفة  
3. تأكيد الطلبات وإرسال إشعارات

### المرحلة 4: لوحة الإدارة (اختيارية)
1. واجهة إدارة المنتجات
2. متابعة الطلبات والمبيعات
3. تقارير وإحصائيات

## متطلبات إضافية

### أمان
- التحقق من صحة البيانات
- حماية ضد SQL injection
- تشفير معلومات الدفع الحساسة

### الأداء  
- Cache للمنتجات الشائعة
- تحسين الصور والأصول
- Pagination للمنتجات الكثيرة

### تجربة المستخدم
- إشعارات الطلبات عبر Email/SMS
- تتبع حالة الشحن
- نظام التقييمات والمراجعات

## حالات الأخطاء المطلوبة
- منتج غير موجود
- نفاد المخزون  
- فشل الدفع
- معلومات غير صحيحة
- مشاكل الشبكة

## ملاحظات للتطوير
- جميع النصوص تدعم العربية والإنجليزية
- التصميم متجاوب لجميع الشاشات
- استخدام Context API لإدارة الحالة
- التوافق مع معايير accessibility
- دعم وضع RTL للنصوص العربية