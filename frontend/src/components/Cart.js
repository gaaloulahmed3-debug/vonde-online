import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '@/App';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';

const Cart = () => {
  const { cart, products, removeFromCart } = useContext(AppContext);
  const [cartWithProducts, setCartWithProducts] = useState([]);
  const [total, setTotal] = useState(0);

  // Combine cart items with product details
  useEffect(() => {
    const enrichedCart = cart.map(cartItem => {
      const product = products.find(p => p.id === cartItem.product_id);
      return {
        ...cartItem,
        product
      };
    }).filter(item => item.product); // Filter out items without valid products

    setCartWithProducts(enrichedCart);
    
    // Calculate total
    const cartTotal = enrichedCart.reduce((sum, item) => {
      return sum + (item.product.price * item.quantity);
    }, 0);
    setTotal(cartTotal);
  }, [cart, products]);

  const handleRemoveItem = async (itemId) => {
    const result = await removeFromCart(itemId);
    if (result.success) {
      toast.success('تم حذف المنتج من السلة');
    } else {
      toast.error(result.error);
    }
  };

  const handleCheckout = () => {
    toast.success('سيتم إضافة نظام الدفع قريباً!');
  };

  if (cartWithProducts.length === 0) {
    return (
      <div className="min-h-screen py-8 px-4 bg-gray-50">
        <div className="container mx-auto">
          <div className="text-center py-16" data-testid="empty-cart">
            <ShoppingBag size={64} className="mx-auto text-gray-400 mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">السلة فارغة</h2>
            <p className="text-gray-600 mb-6">لم تقم بإضافة أي منتجات إلى السلة بعد</p>
            <button 
              onClick={() => window.history.back()}
              className="btn-primary px-6 py-3"
              data-testid="continue-shopping"
            >
              متابعة التسوق
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 bg-gray-50">
      <div className="container mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold text-gray-800 mb-8" data-testid="cart-title">
          سلة التسوق ({cartWithProducts.length} منتج)
        </h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartWithProducts.map((item, index) => (
              <div 
                key={item.id}
                className="card p-4 animate-fade-in-up"
                style={{animationDelay: `${index * 0.1}s`}}
                data-testid={`cart-item-${item.id}`}
              >
                <div className="flex gap-4">
                  {/* Product Image */}
                  <div className="flex-shrink-0">
                    <img 
                      src={item.product.image_url} 
                      alt={item.product.name_ar}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                  </div>

                  {/* Product Details */}
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800 mb-1" data-testid={`item-name-${item.id}`}>
                      {item.product.name_ar}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2">
                      الحجم: {item.size} | اللون: {item.color}
                    </p>
                    
                    {/* Price and Quantity */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-lg font-bold text-orange-600" data-testid={`item-price-${item.id}`}>
                          {item.product.price} ر.س
                        </span>
                        <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-1">
                          <button 
                            className="text-gray-600 hover:text-orange-600"
                            data-testid={`decrease-quantity-${item.id}`}
                          >
                            <Minus size={16} />
                          </button>
                          <span className="font-medium w-8 text-center" data-testid={`item-quantity-${item.id}`}>
                            {item.quantity}
                          </span>
                          <button 
                            className="text-gray-600 hover:text-orange-600"
                            data-testid={`increase-quantity-${item.id}`}
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                      </div>
                      
                      {/* Remove Button */}
                      <button 
                        onClick={() => handleRemoveItem(item.id)}
                        className="text-red-600 hover:text-red-700 p-2"
                        title="حذف من السلة"
                        data-testid={`remove-item-${item.id}`}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Item Total */}
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">إجمالي المنتج:</span>
                    <span className="font-bold text-gray-800" data-testid={`item-total-${item.id}`}>
                      {(item.product.price * item.quantity).toFixed(2)} ر.س
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-8" data-testid="order-summary">
              <h2 className="text-xl font-bold text-gray-800 mb-6">ملخص الطلب</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">المجموع الفرعي:</span>
                  <span className="font-medium" data-testid="subtotal">
                    {total.toFixed(2)} ر.س
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">الشحن:</span>
                  <span className="font-medium text-green-600">مجاني</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">الضريبة:</span>
                  <span className="font-medium">
                    {(total * 0.15).toFixed(2)} ر.س
                  </span>
                </div>
                <hr className="my-4" />
                <div className="flex justify-between text-lg font-bold">
                  <span>المجموع الكلي:</span>
                  <span className="text-orange-600" data-testid="total">
                    {(total * 1.15).toFixed(2)} ر.س
                  </span>
                </div>
              </div>

              <button 
                onClick={handleCheckout}
                className="w-full btn-primary py-3 text-lg mb-4"
                data-testid="checkout-button"
              >
                إتمام الشراء
              </button>
              
              <button 
                onClick={() => window.history.back()}
                className="w-full btn-secondary py-3"
                data-testid="continue-shopping-button"
              >
                متابعة التسوق
              </button>

              {/* Security Badge */}
              <div className="mt-6 text-center">
                <div className="inline-flex items-center gap-2 text-sm text-gray-500">
                  <span>🔒</span>
                  <span>دفع آمن ومحمي</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;