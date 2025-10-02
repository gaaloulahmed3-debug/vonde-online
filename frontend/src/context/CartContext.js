import React, { createContext, useContext, useState, useEffect } from 'react';
import { cartAPI, getSessionId } from '../services/api';
import { toast } from 'sonner';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(getSessionId());

  // Load cart from API on mount
  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      setLoading(true);
      const cartData = await cartAPI.get(sessionId);
      setCart(cartData.items || []);
    } catch (error) {
      console.error('Error loading cart:', error);
      // If API fails, try to load from localStorage as fallback
      const savedCart = localStorage.getItem('hamza-tiktok-cart');
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (product, size, color, quantity = 1) => {
    try {
      setLoading(true);

      const cartItem = {
        product_id: product.id,
        size,
        color,
        quantity
      };

      await cartAPI.add(cartItem);
      
      // Reload cart to get updated data
      await loadCart();

      toast.success('تمت إضافة المنتج إلى السلة', {
        description: `${product.name} - ${size} - ${color}`,
        duration: 3000,
      });

    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('حدث خطأ في إضافة المنتج للسلة');
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (cartId, productId, size, color) => {
    try {
      setLoading(true);
      
      await cartAPI.remove(productId, size, color);
      
      // Remove from local state immediately for better UX
      setCart(prevCart => prevCart.filter(item => item.id !== cartId));
      
      toast.success('تم حذف المنتج من السلة');
      
    } catch (error) {
      console.error('Error removing from cart:', error);
      toast.error('حدث خطأ في حذف المنتج');
      // Reload cart to sync with server
      await loadCart();
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (cartId, productId, size, color, newQuantity) => {
    try {
      setLoading(true);

      if (newQuantity <= 0) {
        await removeFromCart(cartId, productId, size, color);
        return;
      }

      await cartAPI.updateQuantity(productId, size, color, newQuantity);
      
      // Update local state immediately for better UX
      setCart(prevCart => 
        prevCart.map(item => 
          item.id === cartId ? { ...item, quantity: newQuantity } : item
        )
      );

    } catch (error) {
      console.error('Error updating quantity:', error);
      toast.error('حدث خطأ في تحديث الكمية');
      // Reload cart to sync with server
      await loadCart();
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    try {
      setLoading(true);
      await cartAPI.clear(sessionId);
      setCart([]);
      toast.success('تم مسح السلة بالكامل');
    } catch (error) {
      console.error('Error clearing cart:', error);
      toast.error('حدث خطأ في مسح السلة');
    } finally {
      setLoading(false);
    }
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + (item.quantity || 0), 0);
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => {
      const price = item.product?.price || 0;
      const quantity = item.quantity || 0;
      return total + (price * quantity);
    }, 0);
  };

  const getCartItem = (productId, size, color) => {
    return cart.find(item => 
      item.product_id === productId && 
      item.size === size && 
      item.color === color
    );
  };

  const isInCart = (productId, size, color) => {
    return !!getCartItem(productId, size, color);
  };

  const value = {
    cart,
    loading,
    sessionId,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalItems,
    getTotalPrice,
    getCartItem,
    isInCart,
    loadCart,
    isOpen,
    setIsOpen
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};