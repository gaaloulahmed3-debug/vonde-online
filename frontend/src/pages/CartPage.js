import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';
import {
  ArrowRight,
  Minus,
  Plus,
  X,
  ShoppingBag,
  Trash2
} from 'lucide-react';

const CartPage = () => {
  const { 
    cart, 
    removeFromCart, 
    updateQuantity, 
    clearCart, 
    getTotalItems, 
    getTotalPrice 
  } = useCart();

  const handleRemoveItem = (cartId, productName) => {
    removeFromCart(cartId);
    toast.success('تم حذف المنتج من السلة', {
      description: productName,
      duration: 2000,
    });
  };

  const handleClearCart = () => {
    clearCart();
    toast.success('تم مسح السلة بالكامل');
  };

  const formatPrice = (price) => {
    return `$${price.toFixed(2)}`;
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#FAF9F7]">
        <Header />
        
        <div className="max-w-4xl mx-auto px-4 py-16">
          <div className="text-center space-y-8">
            <div className="w-32 h-32 bg-[#F5F3F0] rounded-full flex items-center justify-center mx-auto">
              <ShoppingBag className="h-16 w-16 text-[#C4B5A0]" />
            </div>
            
            <div>
              <h1 className="text-3xl font-light text-[#2C2C2C] mb-4" style={{ fontFamily: 'serif' }}>
                سلة التسوق فارغة
              </h1>
              <p className="text-[#8B7D6B] text-lg">
                أضف بعض المنتجات الرائعة إلى سلتك لتبدأ التسوق
              </p>
            </div>
            
            <Link to="/">
              <Button className="bg-[#C4B5A0] hover:bg-[#B8A889] text-white px-8 py-4 text-lg rounded-lg">
                تصفح المنتجات
                <ArrowRight className="h-5 w-5 mr-3" />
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
          <span className="text-[#2C2C2C] font-medium">سلة التسوق</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-light text-[#2C2C2C]" style={{ fontFamily: 'serif' }}>
                سلة التسوق ({getTotalItems()} منتج)
              </h1>
              <Button
                variant="outline"
                onClick={handleClearCart}
                className="text-red-500 border-red-300 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4 ml-2" />
                مسح الكل
              </Button>
            </div>

            <div className="space-y-4">
              {cart.map((item) => (
                <div key={item.cartId} className="bg-white rounded-xl p-6 shadow-sm border border-[#F5F3F0]">
                  <div className="flex gap-6">
                    {/* Product Image */}
                    <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-lg font-medium text-[#2C2C2C]">
                            {item.name}
                          </h3>
                          <div className="flex items-center gap-4 text-sm text-[#8B7D6B] mt-1">
                            <span>المقاس: {item.size}</span>
                            <span>اللون: {item.color}</span>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveItem(item.cartId, item.name)}
                          className="text-red-500 hover:bg-red-50"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="flex items-center justify-between">
                        {/* Quantity Controls */}
                        <div className="flex items-center border border-[#D4C4B0] rounded-lg">
                          <button
                            onClick={() => updateQuantity(item.cartId, item.quantity - 1)}
                            className="p-2 hover:bg-[#F5F3F0] transition-colors duration-300"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="px-4 py-2 font-medium text-[#2C2C2C] min-w-12 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.cartId, item.quantity + 1)}
                            className="p-2 hover:bg-[#F5F3F0] transition-colors duration-300"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Price */}
                        <div className="text-right">
                          <div className="text-lg font-semibold text-[#2C2C2C]">
                            {formatPrice(item.price * item.quantity)}
                          </div>
                          {item.quantity > 1 && (
                            <div className="text-sm text-[#8B7D6B]">
                              {formatPrice(item.price)} لكل قطعة
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-[#F5F3F0] sticky top-24">
              <h2 className="text-xl font-medium text-[#2C2C2C] mb-6">ملخص الطلب</h2>
              
              <div className="space-y-4">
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
                
                <div className="border-t border-[#D4C4B0] pt-4">
                  <div className="flex justify-between text-lg font-semibold text-[#2C2C2C]">
                    <span>الإجمالي</span>
                    <span>{formatPrice(getTotalPrice() * 1.15)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-4">
                <Link to="/checkout">
                  <Button className="w-full bg-[#C4B5A0] hover:bg-[#B8A889] text-white py-4 text-lg font-medium rounded-lg transition-all duration-300 hover:shadow-lg">
                    إتمام الشراء
                    <ArrowRight className="h-5 w-5 mr-3" />
                  </Button>
                </Link>
                
                <Link to="/">
                  <Button variant="outline" className="w-full border-[#C4B5A0] text-[#C4B5A0] hover:bg-[#C4B5A0] hover:text-white py-3">
                    متابعة التسوق
                  </Button>
                </Link>
              </div>

              {/* Shipping Info */}
              <div className="mt-6 p-4 bg-[#F5F3F0] rounded-lg">
                <div className="text-sm text-[#6B4E37]">
                  <div className="font-medium mb-2">معلومات الشحن:</div>
                  <ul className="space-y-1 text-xs">
                    <li>• توصيل مجاني للطلبات أكثر من $50</li>
                    <li>• التوصيل خلال 2-5 أيام عمل</li>
                    <li>• إرجاع مجاني خلال 30 يوم</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default CartPage;