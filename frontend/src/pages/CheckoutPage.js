import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ordersAPI, paymentsAPI } from '../services/api';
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
  Clock,
  Loader2
} from 'lucide-react';

const CheckoutPage = () => {
  const { cart, getTotalItems, getTotalPrice, clearCart, sessionId } = useCart();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderCompleted, setOrderCompleted] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);
  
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
    
    // Notes
    notes: ''
  });

  // Check for successful payment on page load
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session_id');
    
    if (sessionId) {
      verifyPayment(sessionId);
    }
  }, []);

  const verifyPayment = async (sessionId) => {
    try {
      setIsProcessing(true);
      
      // Check payment status
      const paymentStatus = await paymentsAPI.getStripeStatus(sessionId);
      
      if (paymentStatus.payment_status === 'paid') {
        // Payment successful
        setOrderCompleted(true);
        
        // Get order details if available
        if (paymentStatus.order_id) {
          try {
            const orderData = await ordersAPI.getById(paymentStatus.order_id);
            setCompletedOrder(orderData);
          } catch (error) {
            console.error('Error fetching order:', error);
          }
        }
        
        // Clear cart
        clearCart();
        
        toast.success('تم تأكيد طلبك بنجاح! 🎉', {
          description: 'سيتم إرسال تفاصيل الطلب على بريدك الإلكتروني',
          duration: 5000,
        });
      } else {
        toast.error('لم يتم تأكيد الدفع. يرجى المحاولة مرة أخرى.');
        navigate('/cart');
      }
      
    } catch (error) {
      console.error('Error verifying payment:', error);
      toast.error('حدث خطأ في التحقق من الدفع');
      navigate('/cart');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validateForm = () => {
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'address', 'city'];
    
    for (const field of requiredFields) {
      if (!formData[field]?.trim()) {
        toast.error(`يرجى ملء جميع الحقول المطلوبة`);
        return false;
      }
    }
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('يرجى إدخال بريد إلكتروني صحيح');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    if (cart.length === 0) {
      toast.error('السلة فارغة');
      navigate('/cart');
      return;
    }

    try {
      setIsProcessing(true);

      // Create order data
      const orderData = {
        customer_info: {
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          phone: formData.phone
        },
        shipping_address: {
          address: formData.address,
          city: formData.city,
          postal_code: formData.postalCode || null,
          country: formData.country
        },
        items: cart.map(item => ({
          product_id: item.product_id,
          size: item.size,
          color: item.color,
          quantity: item.quantity
        })),
        payment_method: 'stripe',
        notes: formData.notes || null
      };

      // Create order
      const order = await ordersAPI.createFromCart(sessionId, orderData);
      
      // Calculate total with tax
      const totalAmount = getTotalPrice() * 1.15; // 15% tax
      
      // Create Stripe payment session
      const currentUrl = window.location.origin;
      const paymentData = {
        order_id: order.id,
        amount: parseFloat(totalAmount.toFixed(2)),
        currency: 'USD',
        success_url: `${currentUrl}/checkout`,
        cancel_url: `${currentUrl}/checkout`
      };

      const stripeSession = await paymentsAPI.createStripeSession(paymentData);
      
      // Redirect to Stripe Checkout
      if (stripeSession.checkout_url) {
        window.location.href = stripeSession.checkout_url;
      } else {
        throw new Error('لم يتم الحصول على رابط الدفع');
      }

    } catch (error) {
      console.error('Error processing checkout:', error);
      toast.error('حدث خطأ في معالجة الطلب. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsProcessing(false);
    }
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
              <div className="text-2xl font-semibold text-[#2C2C2C] mb-6">
                #{completedOrder?.order_number || 'HT2024001'}
              </div>
              
              <div className="space-y-3 text-right">
                <div className="flex justify-between">
                  <span className="text-[#8B7D6B]">حالة الطلب</span>
                  <span className="text-green-600 font-medium">مؤكد</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8B7D6B]">المبلغ الإجمالي</span>
                  <span className="font-medium text-[#2C2C2C]">
                    {completedOrder ? formatPrice(completedOrder.total_amount) : formatPrice(getTotalPrice() * 1.15)}
                  </span>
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
  if (cart.length === 0 && !isProcessing) {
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

  // Show processing state
  if (isProcessing) {
    return (
      <div className="min-h-screen bg-[#FAF9F7] flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-[#C4B5A0] mx-auto" />
          <h2 className="text-2xl font-light text-[#2C2C2C]">جاري المعالجة...</h2>
          <p className="text-[#8B7D6B]">يرجى عدم إغلاق النافذة</p>
        </div>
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
                  <div>
                    <Label htmlFor="notes">ملاحظات إضافية</Label>
                    <textarea
                      id="notes"
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      rows={3}
                      className="mt-1 w-full px-3 py-2 border border-[#D4C4B0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#C4B5A0] focus:border-transparent"
                      placeholder="أي طلبات أو ملاحظات خاصة..."
                    />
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
                
                <div className="flex items-center gap-4 p-4 bg-[#F5F3F0] rounded-lg">
                  <CreditCard className="h-8 w-8 text-[#C4B5A0]" />
                  <div>
                    <div className="font-medium text-[#2C2C2C]">الدفع الآمن عبر Stripe</div>
                    <div className="text-sm text-[#8B7D6B]">جميع البيانات محمية بتشفير عالي المستوى</div>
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
                    <div key={item.id} className="flex gap-3">
                      <img
                        src={item.product?.images?.[0] || item.product?.image}
                        alt={item.product?.name}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <div className="text-sm font-medium text-[#2C2C2C] line-clamp-2">
                          {item.product?.name}
                        </div>
                        <div className="text-xs text-[#8B7D6B] mt-1">
                          {item.size} • {item.color} • ×{item.quantity}
                        </div>
                        <div className="text-sm font-semibold text-[#2C2C2C] mt-1">
                          {formatPrice((item.product?.price || 0) * item.quantity)}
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
                    <span>الضرائب (15%)</span>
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
                      <Loader2 className="h-5 w-5 mr-3 animate-spin" />
                      جاري المعالجة...
                    </>
                  ) : (
                    <>
                      الدفع الآمن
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