import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_BASE = `${BACKEND_URL}/api`;

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding session ID
api.interceptors.request.use(
  (config) => {
    // Add session ID to requests that need it
    const sessionId = localStorage.getItem('hamza-tiktok-session') || generateSessionId();
    
    if (config.url?.includes('cart') && config.method !== 'get') {
      config.params = { ...config.params, session_id: sessionId };
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Helper function to generate session ID
function generateSessionId() {
  const sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  localStorage.setItem('hamza-tiktok-session', sessionId);
  return sessionId;
}

// Get current session ID
export function getSessionId() {
  return localStorage.getItem('hamza-tiktok-session') || generateSessionId();
}

// ==================== PRODUCTS API ====================
export const productsAPI = {
  // Get all products with optional filtering
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/products', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  },

  // Get product by ID
  getById: async (id) => {
    try {
      const response = await api.get(`/products/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching product:', error);
      throw error;
    }
  },

  // Get products by category
  getByCategory: async (category, params = {}) => {
    try {
      const response = await api.get(`/products/category/${category}`, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching products by category:', error);
      throw error;
    }
  },

  // Get featured products
  getFeatured: async (limit = 6) => {
    try {
      const response = await api.get('/products/featured/list', { params: { limit } });
      return response.data;
    } catch (error) {
      console.error('Error fetching featured products:', error);
      throw error;
    }
  },

  // Create product (admin only)
  create: async (productData) => {
    try {
      const response = await api.post('/products', productData);
      return response.data;
    } catch (error) {
      console.error('Error creating product:', error);
      throw error;
    }
  },

  // Update product (admin only)
  update: async (id, productData) => {
    try {
      const response = await api.put(`/products/${id}`, productData);
      return response.data;
    } catch (error) {
      console.error('Error updating product:', error);
      throw error;
    }
  },

  // Delete product (admin only)
  delete: async (id) => {
    try {
      const response = await api.delete(`/products/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting product:', error);
      throw error;
    }
  }
};

// ==================== CART API ====================
export const cartAPI = {
  // Get cart items
  get: async (sessionId = null) => {
    try {
      const session = sessionId || getSessionId();
      const response = await api.get(`/cart/${session}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching cart:', error);
      throw error;
    }
  },

  // Add item to cart
  add: async (item) => {
    try {
      const response = await api.post('/cart/add', item);
      return response.data;
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw error;
    }
  },

  // Update cart item quantity
  updateQuantity: async (productId, size, color, quantity) => {
    try {
      const response = await api.put('/cart/update', null, {
        params: { product_id: productId, size, color, quantity }
      });
      return response.data;
    } catch (error) {
      console.error('Error updating cart item:', error);
      throw error;
    }
  },

  // Remove item from cart
  remove: async (productId, size, color) => {
    try {
      const response = await api.delete('/cart/remove', {
        params: { product_id: productId, size, color }
      });
      return response.data;
    } catch (error) {
      console.error('Error removing from cart:', error);
      throw error;
    }
  },

  // Clear cart
  clear: async (sessionId = null) => {
    try {
      const session = sessionId || getSessionId();
      const response = await api.delete(`/cart/clear/${session}`);
      return response.data;
    } catch (error) {
      console.error('Error clearing cart:', error);
      throw error;
    }
  },

  // Get cart count
  getCount: async (sessionId = null) => {
    try {
      const session = sessionId || getSessionId();
      const response = await api.get(`/cart/${session}/count`);
      return response.data;
    } catch (error) {
      console.error('Error getting cart count:', error);
      throw error;
    }
  }
};

// ==================== ORDERS API ====================
export const ordersAPI = {
  // Create order
  create: async (orderData) => {
    try {
      const response = await api.post('/orders', orderData);
      return response.data;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  },

  // Create order from cart
  createFromCart: async (sessionId, orderData) => {
    try {
      const response = await api.post(`/orders/from-cart/${sessionId}`, orderData);
      return response.data;
    } catch (error) {
      console.error('Error creating order from cart:', error);
      throw error;
    }
  },

  // Get order by ID
  getById: async (orderId) => {
    try {
      const response = await api.get(`/orders/${orderId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching order:', error);
      throw error;
    }
  },

  // Get order by order number
  getByNumber: async (orderNumber) => {
    try {
      const response = await api.get(`/orders/number/${orderNumber}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching order by number:', error);
      throw error;
    }
  },

  // Update order status
  updateStatus: async (orderId, status, paymentStatus = null) => {
    try {
      const params = { status };
      if (paymentStatus) params.payment_status = paymentStatus;
      
      const response = await api.put(`/orders/${orderId}/status`, null, { params });
      return response.data;
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  }
};

// ==================== PAYMENTS API ====================
export const paymentsAPI = {
  // Create Stripe payment session
  createStripeSession: async (paymentData) => {
    try {
      const response = await api.post('/payments/stripe/create-session', paymentData);
      return response.data;
    } catch (error) {
      console.error('Error creating Stripe session:', error);
      throw error;
    }
  },

  // Get payment status
  getStripeStatus: async (sessionId) => {
    try {
      const response = await api.get(`/payments/stripe/status/${sessionId}`);
      return response.data;
    } catch (error) {
      console.error('Error getting payment status:', error);
      throw error;
    }
  },

  // Create payment intent
  createIntent: async (paymentData) => {
    try {
      const response = await api.post('/payments/create-payment-intent', paymentData);
      return response.data;
    } catch (error) {
      console.error('Error creating payment intent:', error);
      throw error;
    }
  },

  // Get payment transaction
  getTransaction: async (sessionId) => {
    try {
      const response = await api.get(`/payments/transaction/${sessionId}`);
      return response.data;
    } catch (error) {
      console.error('Error getting payment transaction:', error);
      throw error;
    }
  },

  // Verify payment
  verify: async (sessionId, orderId) => {
    try {
      const response = await api.post('/payments/verify-payment', null, {
        params: { session_id: sessionId, order_id: orderId }
      });
      return response.data;
    } catch (error) {
      console.error('Error verifying payment:', error);
      throw error;
    }
  }
};

// ==================== STORE API ====================
export const storeAPI = {
  // Get store information
  getInfo: async () => {
    try {
      const response = await api.get('/');
      return response.data;
    } catch (error) {
      console.error('Error fetching store info:', error);
      throw error;
    }
  },

  // Health check
  healthCheck: async () => {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      console.error('Error checking health:', error);
      throw error;
    }
  }
};

export default api;