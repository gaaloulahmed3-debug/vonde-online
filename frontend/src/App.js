import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import "@/App.css";

// Components
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import Home from "@/components/Home";
import ProductList from "@/components/ProductList";
import Cart from "@/components/Cart";
import Auth from "@/components/Auth";
import AdminPanel from "@/components/AdminPanel";
import ContactPage from "@/components/ContactPage";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Context for global state
export const AppContext = React.createContext();

function App() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  // Initialize app
  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    // Check for stored token
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Validate token by fetching user cart
      try {
        await fetchCart();
      } catch (error) {
        // Invalid token
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
      }
    }
    
    await fetchProducts();
    await initializeSampleProducts();
    setLoading(false);
  };

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${API}/products`);
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchCart = async () => {
    try {
      const response = await axios.get(`${API}/cart`);
      setCart(response.data);
    } catch (error) {
      console.error('Error fetching cart:', error);
    }
  };

  const initializeSampleProducts = async () => {
    try {
      await axios.post(`${API}/init-products`);
    } catch (error) {
      // Products might already exist
      console.log('Sample products initialization:', error.message);
    }
  };

  const login = async (credentials) => {
    try {
      const response = await axios.post(`${API}/auth/login`, credentials);
      const { token, user: userData } = response.data;
      
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(userData);
      await fetchCart();
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Login failed' };
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post(`${API}/auth/register`, userData);
      const { token, user: newUser } = response.data;
      
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(newUser);
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Registration failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    setCart([]);
  };

  const addToCart = async (productId, size, color, quantity = 1) => {
    try {
      const response = await axios.post(`${API}/cart`, {
        product_id: productId,
        size,
        color,
        quantity
      });
      setCart([...cart, response.data]);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Failed to add to cart' };
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      await axios.delete(`${API}/cart/${itemId}`);
      setCart(cart.filter(item => item.id !== itemId));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Failed to remove from cart' };
    }
  };

  const contextValue = {
    user,
    products,
    cart,
    login,
    register,
    logout,
    addToCart,
    removeFromCart,
    fetchProducts
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-orange-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto"></div>
          <p className="mt-4 text-amber-800 font-semibold">جاري تحميل متجر حمزة تيك توك...</p>
        </div>
      </div>
    );
  }

  return (
    <AppContext.Provider value={contextValue}>
      <div className="App" dir="rtl">
        <BrowserRouter>
          <Header />
          <main className="min-h-screen">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/products/:category" element={<ProductList />} />
              <Route path="/cart" element={user ? <Cart /> : <Navigate to="/auth" />} />
              <Route path="/auth" element={!user ? <Auth /> : <Navigate to="/" />} />
              <Route path="/admin" element={user?.is_admin ? <AdminPanel /> : <Navigate to="/" />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/shipping" element={<div className="p-8 text-center">صفحة الشحن والتوصيل - قريباً</div>} />
              <Route path="/returns" element={<div className="p-8 text-center">صفحة الإرجاع - قريباً</div>} />
              <Route path="/faq" element={<div className="p-8 text-center">الأسئلة الشائعة - قريباً</div>} />
              <Route path="/privacy" element={<div className="p-8 text-center">سياسة الخصوصية - قريباً</div>} />
              <Route path="/terms" element={<div className="p-8 text-center">الشروط والأحكام - قريباً</div>} />
            </Routes>
          </main>
          <Footer />
          <WhatsAppFloat />
        </BrowserRouter>
      </div>
    </AppContext.Provider>
  );
}

export default App;