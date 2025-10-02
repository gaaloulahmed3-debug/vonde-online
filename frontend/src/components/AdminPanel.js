import React, { useState, useContext, useEffect } from 'react';
import { AppContext } from '@/App';
import { Plus, Edit, Trash2, Package, Users, ShoppingCart, DollarSign } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminPanel = () => {
  const { products, fetchProducts, user } = useContext(AppContext);
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalUsers: 0,
    totalOrders: 0,
    revenue: 0
  });

  const [productForm, setProductForm] = useState({
    name: '',
    name_ar: '',
    description: '',
    description_ar: '',
    price: '',
    image_url: '',
    category: 'men',
    size: ['S', 'M', 'L', 'XL'],
    colors: ['أسود', 'أبيض', 'أزرق']
  });

  useEffect(() => {
    if (user?.is_admin) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = () => {
    // Mock stats for now
    setStats({
      totalProducts: products.length,
      totalUsers: 25,
      totalOrders: 12,
      revenue: 1250.75
    });
  };

  const handleInputChange = (e) => {
    setProductForm({
      ...productForm,
      [e.target.name]: e.target.value
    });
  };

  const handleArrayInputChange = (field, value) => {
    const items = value.split(',').map(item => item.trim()).filter(item => item);
    setProductForm({
      ...productForm,
      [field]: items
    });
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API}/products`, {
        ...productForm,
        price: parseFloat(productForm.price)
      });
      
      if (response.status === 200) {
        toast.success('تم إضافة المنتج بنجاح');
        setShowAddProduct(false);
        setProductForm({
          name: '',
          name_ar: '',
          description: '',
          description_ar: '',
          price: '',
          image_url: '',
          category: 'men',
          size: ['S', 'M', 'L', 'XL'],
          colors: ['أسود', 'أبيض', 'أزرق']
        });
        fetchProducts();
        fetchStats();
      }
    } catch (error) {
      toast.error('فشل في إضافة المنتج: ' + (error.response?.data?.detail || 'خطأ غير معروف'));
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
      try {
        await axios.delete(`${API}/products/${productId}`);
        toast.success('تم حذف المنتج بنجاح');
        fetchProducts();
        fetchStats();
      } catch (error) {
        toast.error('فشل في حذف المنتج: ' + (error.response?.data?.detail || 'خطأ غير معروف'));
      }
    }
  };

  const startEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      name_ar: product.name_ar,
      description: product.description,
      description_ar: product.description_ar,
      price: product.price.toString(),
      image_url: product.image_url,
      category: product.category,
      size: product.size,
      colors: product.colors
    });
    setShowAddProduct(true);
  };

  const tabs = [
    { id: 'overview', name: 'نظرة عامة', icon: <Package size={20} /> },
    { id: 'products', name: 'إدارة المنتجات', icon: <ShoppingCart size={20} /> },
    { id: 'users', name: 'المستخدمين', icon: <Users size={20} /> }
  ];

  if (!user?.is_admin) {
    return (
      <div className="min-h-screen py-8 px-4 bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">غير مسموح</h1>
          <p className="text-gray-600">ليس لديك صلاحية للوصول إلى لوحة الإدارة</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 bg-gray-50">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8" data-testid="admin-header">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">لوحة إدارة متجر حمزة تيك توك</h1>
          <p className="text-gray-600">إدارة المنتجات والمبيعات والمستخدمين</p>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-reverse space-x-8" data-testid="admin-tabs">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-2 px-4 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-orange-500 text-orange-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                  data-testid={`tab-${tab.id}`}
                >
                  {tab.icon}
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6" data-testid="overview-section">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="card p-6 text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 text-blue-600 rounded-full mb-4">
                  <Package size={24} />
                </div>
                <h3 className="text-2xl font-bold text-gray-800" data-testid="total-products">{stats.totalProducts}</h3>
                <p className="text-gray-600">إجمالي المنتجات</p>
              </div>
              
              <div className="card p-6 text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 text-green-600 rounded-full mb-4">
                  <Users size={24} />
                </div>
                <h3 className="text-2xl font-bold text-gray-800" data-testid="total-users">{stats.totalUsers}</h3>
                <p className="text-gray-600">إجمالي العملاء</p>
              </div>
              
              <div className="card p-6 text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-orange-100 text-orange-600 rounded-full mb-4">
                  <ShoppingCart size={24} />
                </div>
                <h3 className="text-2xl font-bold text-gray-800" data-testid="total-orders">{stats.totalOrders}</h3>
                <p className="text-gray-600">إجمالي الطلبات</p>
              </div>
              
              <div className="card p-6 text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 text-purple-600 rounded-full mb-4">
                  <DollarSign size={24} />
                </div>
                <h3 className="text-2xl font-bold text-gray-800" data-testid="total-revenue">{stats.revenue} ر.س</h3>
                <p className="text-gray-600">إجمالي المبيعات</p>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="card p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">النشاط الأخير</h2>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-700">تم إضافة منتج جديد: قميص قطني أزرق</span>
                  <span className="text-xs text-gray-500 mr-auto">منذ ساعتين</span>
                </div>
                <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-sm text-gray-700">طلب جديد من العميل أحمد محمد</span>
                  <span className="text-xs text-gray-500 mr-auto">منذ 3 ساعات</span>
                </div>
                <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <span className="text-sm text-gray-700">تحديث أسعار المجموعة الشتوية</span>
                  <span className="text-xs text-gray-500 mr-auto">منذ يوم واحد</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div className="space-y-6" data-testid="products-section">
            {/* Add Product Button */}
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">إدارة المنتجات ({products.length})</h2>
              <button
                onClick={() => setShowAddProduct(true)}
                className="btn-primary flex items-center gap-2"
                data-testid="add-product-button"
              >
                <Plus size={18} />
                إضافة منتج جديد
              </button>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <div key={product.id} className="card overflow-hidden" data-testid={`admin-product-${product.id}`}>
                  <div className="relative">
                    <img 
                      src={product.image_url} 
                      alt={product.name_ar}
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute top-2 left-2">
                      <span className={`badge ${product.in_stock ? 'badge-success' : 'badge-warning'}`}>
                        {product.in_stock ? 'متوفر' : 'نفدت الكمية'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-800 mb-2">{product.name_ar}</h3>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description_ar}</p>
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-lg font-bold text-orange-600">{product.price} ر.س</span>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {product.category === 'men' && 'رجالي'}
                        {product.category === 'women' && 'نسائي'}
                        {product.category === 'kids' && 'أطفال'}
                      </span>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEditProduct(product)}
                        className="flex-1 btn-secondary text-sm py-2 flex items-center justify-center gap-2"
                        data-testid={`edit-product-${product.id}`}
                      >
                        <Edit size={14} />
                        تعديل
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product.id)}
                        className="p-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                        data-testid={`delete-product-${product.id}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6" data-testid="users-section">
            <h2 className="text-2xl font-bold text-gray-800">إدارة المستخدمين</h2>
            <div className="card p-6">
              <p className="text-gray-600 text-center py-8">
                ستتم إضافة إدارة المستخدمين قريباً...
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Product Modal */}
      {showAddProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" data-testid="product-modal">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">
                {editingProduct ? 'تعديل المنتج' : 'إضافة منتج جديد'}
              </h2>
            </div>
            
            <form onSubmit={handleAddProduct} className="p-6 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">الاسم (العربي)</label>
                  <input
                    type="text"
                    name="name_ar"
                    value={productForm.name_ar}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                    data-testid="product-name-ar"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">الاسم (الإنجليزي)</label>
                  <input
                    type="text"
                    name="name"
                    value={productForm.name}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                    data-testid="product-name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الوصف (العربي)</label>
                <textarea
                  name="description_ar"
                  value={productForm.description_ar}
                  onChange={handleInputChange}
                  className="input-field"
                  rows="3"
                  required
                  data-testid="product-description-ar"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الوصف (الإنجليزي)</label>
                <textarea
                  name="description"
                  value={productForm.description}
                  onChange={handleInputChange}
                  className="input-field"
                  rows="3"
                  required
                  data-testid="product-description"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">السعر (ر.س)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="price"
                    value={productForm.price}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                    data-testid="product-price"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">الفئة</label>
                  <select
                    name="category"
                    value={productForm.category}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                    data-testid="product-category"
                  >
                    <option value="men">ملابس رجالية</option>
                    <option value="women">ملابس نسائية</option>
                    <option value="kids">ملابس أطفال</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">رابط الصورة</label>
                <input
                  type="url"
                  name="image_url"
                  value={productForm.image_url}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                  data-testid="product-image-url"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">الأحجام (مفصولة بفواصل)</label>
                  <input
                    type="text"
                    value={productForm.size.join(', ')}
                    onChange={(e) => handleArrayInputChange('size', e.target.value)}
                    className="input-field"
                    placeholder="S, M, L, XL"
                    data-testid="product-sizes"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">الألوان (مفصولة بفواصل)</label>
                  <input
                    type="text"
                    value={productForm.colors.join(', ')}
                    onChange={(e) => handleArrayInputChange('colors', e.target.value)}
                    className="input-field"
                    placeholder="أسود, أبيض, أزرق"
                    data-testid="product-colors"
                  />
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 btn-primary py-3"
                  data-testid="save-product"
                >
                  {editingProduct ? 'حفظ التعديلات' : 'إضافة المنتج'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddProduct(false);
                    setEditingProduct(null);
                    setProductForm({
                      name: '',
                      name_ar: '',
                      description: '',
                      description_ar: '',
                      price: '',
                      image_url: '',
                      category: 'men',
                      size: ['S', 'M', 'L', 'XL'],
                      colors: ['أسود', 'أبيض', 'أزرق']
                    });
                  }}
                  className="flex-1 btn-secondary py-3"
                  data-testid="cancel-product"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;