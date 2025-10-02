import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Separator } from '../components/ui/separator';
import { toast } from 'sonner';
import {
  ArrowRight,
  CreditCard,
  Shield,
  CheckCircle2,
  Truck,
  Clock
} from 'lucide-react';

const CheckoutPage = () => {
  const { cart, getTotalItems, getTotalPrice, clearCart } = useCart();
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderCompleted, setOrderCompleted] = useState(false);
  
  const [formData, setFormData] = useState({
    // Customer Information
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    
    // Shipping Address
    address: '',
    city: '',
    postalCode: '',
    country: 'السعودية',
    
    // Payment Information
    cardNumber: '',
    cardExpiry: '',
    cardCvc: '',
    cardName: ''
  });

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    setIsProcessing(false);
    setOrderCompleted(true);
    clearCart();
    
    toast.success('تم تأكيد طلبك بنجاح! 🎉', {
      description: 'سيتم إرسال تفاصيل الطلب على بريدك الإلكتروني',
      duration: 5000,
    });
  };

  const formatPrice = (price) => {
    return `$${price.toFixed(2)}`;
  };

  // If order is completed, show success page
  if (orderCompleted) {
    return (
      <div className="min-h-screen bg-[#FAF9F7]">
        <Header />
        
        <div className="max-w-4xl mx-auto px-4 py-16">
          <div className="text-center space-y-8">
            <div className="w-32 h-32 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-16 w-16 text-green-600" />
            </div>
            
            <div>
              <h1 className="text-3xl font-light text-[#2C2C2C] mb-4" style={{ fontFamily: 'serif' }}>
                تم تأكيد طلبك!
              </h1>
              <p className="text-[#8B7D6B] text-lg">
                شكراً لك على الثقة. سيتم التواصل معك قريباً لتأكيد تفاصيل التوصيل.
              </p>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-sm border border-[#F5F3F0] max-w-md mx-auto">
              <div className="text-sm text-[#8B7D6B] mb-2">رقم الطلب</div>
              <div className="text-2xl font-semibold text-[#2C2C2C] mb-6">#HT2024001</div>
              
              <div className="space-y-3 text-right">
                <div className="flex justify-between">
                  <span className="text-[#8B7D6B]">حالة الطلب</span>
                  <span className="text-green-600 font-medium">مؤكد</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8B7D6B]">المبلغ الإجمالي</span>
                  <span className="font-medium text-[#2C2C2C]">{formatPrice(getTotalPrice() * 1.15)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8B7D6B]">وقت التوصيل المتوقع</span>
                  <span className="font-medium text-[#2C2C2C]">2-5 أيام</span>
                </div>
              </div>
            </div>
            
            <Link to="/">
              <Button className="bg-[#C4B5A0] hover:bg-[#B8A889] text-white px-8 py-4 text-lg rounded-lg">
                العودة للتسوق
                <ArrowRight className="h-5 w-5 mr-3" />
              </Button>
            </Link>
          </div>
        </div>
        
        <Footer />
      </div>
    );
  }

  // If cart is empty, redirect to cart page
  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#FAF9F7]">
        <Header />
        
        <div className="max-w-4xl mx-auto px-4 py-16">
          <div className="text-center space-y-8">
            <h1 className="text-3xl font-light text-[#2C2C2C]" style={{ fontFamily: 'serif' }}>
              لا توجد منتجات في سلة التسوق
            </h1>
            <Link to="/cart">
              <Button className="bg-[#C4B5A0] hover:bg-[#B8A889] text-white px-8 py-4 text-lg rounded-lg">
                العودة إلى السلة
              </Button>
            </Link>
          </div>
        </div>
        
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F7]">
      <Header />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-[#8B7D6B] mb-8">
          <Link to="/" className="hover:text-[#C4B5A0] transition-colors">الرئيسية</Link>
          <ArrowRight className="h-4 w-4" />
          <Link to="/cart" className="hover:text-[#C4B5A0] transition-colors">السلة</Link>
          <ArrowRight className="h-4 w-4" />
          <span className="text-[#2C2C2C] font-medium">إتمام الشراء</span>
        </div>

        <h1 className="text-3xl font-light text-[#2C2C2C] mb-8" style={{ fontFamily: 'serif' }}>
          إتمام الشراء
        </h1>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Checkout Form */}
            <div className="lg:col-span-2 space-y-8">
              {/* Customer Information */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-[#F5F3F0]">
                <h2 className="text-xl font-medium text-[#2C2C2C] mb-6 flex items-center gap-3">
                  <div className="w-8 h-8 bg-[#C4B5A0] text-white rounded-full flex items-center justify-center text-sm font-medium">1</div>
                  معلومات العميل
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">الاسم الأول *</Label>
                    <Input
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">اسم العائلة *</Label>
                    <Input
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">البريد الإلكتروني *</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">رقم الهاتف *</Label>
                    <Input
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="mt-1"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-[#F5F3F0]">
                <h2 className="text-xl font-medium text-[#2C2C2C] mb-6 flex items-center gap-3">
                  <div className="w-8 h-8 bg-[#C4B5A0] text-white rounded-full flex items-center justify-center text-sm font-medium">2</div>
                  عنوان التوصيل
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="address">العنوان *</Label>
                    <Input
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      className="mt-1"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="city">المدينة *</Label>
                      <Input
                        id="city"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className="mt-1"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="postalCode">الرمز البريدي</Label>
                      <Input
                        id="postalCode"
                        name="postalCode"
                        value={formData.postalCode}
                        onChange={handleInputChange}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="country">الدولة</Label>
                      <Input
                        id="country"
                        name="country"
                        value={formData.country}
                        onChange={handleInputChange}
                        className="mt-1"
                        readOnly
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Information */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-[#F5F3F0]">
                <h2 className="text-xl font-medium text-[#2C2C2C] mb-6 flex items-center gap-3">
                  <div className="w-8 h-8 bg-[#C4B5A0] text-white rounded-full flex items-center justify-center text-sm font-medium">3</div>
                  معلومات الدفع
                  <Shield className="h-5 w-5 text-green-600 mr-2" />
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="cardNumber">رقم البطاقة *</Label>
                    <div className="relative">
                      <Input
                        id="cardNumber"
                        name="cardNumber"
                        placeholder="1234 5678 9012 3456"
                        value={formData.cardNumber}
                        onChange={handleInputChange}
                        className="mt-1 pr-12"
                        required
                      />
                      <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#8B7D6B]" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="cardExpiry">تاريخ الانتهاء *</Label>
                      <Input
                        id="cardExpiry"
                        name="cardExpiry"
                        placeholder="MM/YY"
                        value={formData.cardExpiry}
                        onChange={handleInputChange}
                        className="mt-1"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="cardCvc">CVC *</Label>
                      <Input
                        id="cardCvc"
                        name="cardCvc"
                        placeholder="123"
                        value={formData.cardCvc}
                        onChange={handleInputChange}
                        className="mt-1"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="cardName">اسم حامل البطاقة *</Label>
                    <Input
                      id="cardName"
                      name="cardName"
                      value={formData.cardName}
                      onChange={handleInputChange}
                      className="mt-1"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="space-y-6">
              <div className="bg-white rounded-xl p-6 shadow-sm border border-[#F5F3F0] sticky top-24">
                <h2 className="text-xl font-medium text-[#2C2C2C] mb-6">ملخص الطلب</h2>
                
                {/* Cart Items */}
                <div className="space-y-4 mb-6">
                  {cart.map((item) => (
                    <div key={item.cartId} className="flex gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <div className="text-sm font-medium text-[#2C2C2C] line-clamp-2">
                          {item.name}
                        </div>
                        <div className="text-xs text-[#8B7D6B] mt-1">
                          {item.size} • {item.color} • ×{item.quantity}
                        </div>
                        <div className="text-sm font-semibold text-[#2C2C2C] mt-1">
                          {formatPrice(item.price * item.quantity)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator className="my-6" />
                
                {/* Order Totals */}
                <div className="space-y-3">
                  <div className="flex justify-between text-[#6B4E37]">
                    <span>المجموع الفرعي ({getTotalItems()} منتج)</span>
                    <span>{formatPrice(getTotalPrice())}</span>
                  </div>
                  
                  <div className="flex justify-between text-[#6B4E37]">
                    <span>الشحن</span>
                    <span className="text-green-600">مجاني</span>
                  </div>
                  
                  <div className="flex justify-between text-[#6B4E37]">
                    <span>الضرائب</span>
                    <span>{formatPrice(getTotalPrice() * 0.15)}</span>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex justify-between text-lg font-semibold text-[#2C2C2C]">
                    <span>الإجمالي</span>
                    <span>{formatPrice(getTotalPrice() * 1.15)}</span>
                  </div>
                </div>

                {/* Place Order Button */}
                <Button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full bg-[#C4B5A0] hover:bg-[#B8A889] text-white py-4 text-lg font-medium rounded-lg transition-all duration-300 hover:shadow-lg mt-8"
                >
                  {isProcessing ? (
                    <>
                      <Clock className="h-5 w-5 mr-3 animate-spin" />
                      جاري المعالجة...
                    </>
                  ) : (
                    <>
                      تأكيد الطلب
                      <ArrowRight className="h-5 w-5 mr-3" />
                    </>
                  )}
                </Button>

                {/* Security Notice */}
                <div className="mt-6 p-4 bg-[#F5F3F0] rounded-lg">
                  <div className="flex items-center gap-2 text-sm text-[#6B4E37]">
                    <Shield className="h-4 w-4 text-green-600" />
                    <span className="font-medium">معلوماتك محمية بـ SSL</span>
                  </div>
                  <p className="text-xs text-[#8B7D6B] mt-2">
                    جميع البيانات محمية بتشفير عالي المستوى
                  </p>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  );
};

export default CheckoutPage;