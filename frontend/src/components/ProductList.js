import React, { useContext, useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { AppContext } from '@/App';
import { ShoppingCart, Heart, Eye } from 'lucide-react';
import { toast } from 'sonner';

const ProductList = () => {
  const { category } = useParams();
  const { products, user, addToCart } = useContext(AppContext);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  
  // Filter products by category
  const categoryProducts = products.filter(product => product.category === category);
  
  const categoryNames = {
    men: 'ملابس رجالية',
    women: 'ملابس نسائية',
    kids: 'ملابس أطفال'
  };

  const handleAddToCart = async (product) => {
    if (!user) {
      toast.error('يجب تسجيل الدخول أولاً');
      return;
    }
    
    if (!selectedSize || !selectedColor) {
      toast.error('يرجى اختيار الحجم واللون');
      return;
    }
    
    const result = await addToCart(product.id, selectedSize, selectedColor);
    if (result.success) {
      toast.success('تمت إضافة المنتج إلى السلة');
      setSelectedProduct(null);
      setSelectedSize('');
      setSelectedColor('');
    } else {
      toast.error(result.error);
    }
  };

  const openProductModal = (product) => {
    setSelectedProduct(product);
    setSelectedSize(product.size[0] || '');
    setSelectedColor(product.colors[0] || '');
  };

  return (
    <div className="min-h-screen py-8 px-4 bg-gray-50">
      <div className="container mx-auto">
        {/* Category Header */}
        <div className="text-center mb-12" data-testid="category-header">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            {categoryNames[category]}
          </h1>
          <p className="text-gray-600 text-lg">
            اكتشف أحدث المجموعات والعروض المميزة
          </p>
        </div>

        {/* Products Grid */}
        {categoryProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" data-testid="products-grid">
            {categoryProducts.map((product, index) => (
              <div 
                key={product.id}
                className="card overflow-hidden animate-fade-in-up"
                style={{animationDelay: `${index * 0.1}s`}}
                data-testid={`product-card-${product.id}`}
              >
                {/* Product Image */}
                <div className="relative group">
                  <img 
                    src={product.image_url} 
                    alt={product.name_ar}
                    className="w-full h-48 object-cover product-image"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center">
                    <button 
                      onClick={() => openProductModal(product)}
                      className="bg-white text-orange-600 p-3 rounded-full opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300 shadow-lg"
                      data-testid={`view-product-${product.id}`}
                    >
                      <Eye size={20} />
                    </button>
                  </div>
                  
                  {/* Stock Badge */}
                  <div className="absolute top-2 left-2">
                    {product.in_stock ? (
                      <span className="badge badge-success">متوفر</span>
                    ) : (
                      <span className="badge badge-warning">نفدت الكمية</span>
                    )}
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2" data-testid={`product-name-${product.id}`}>
                    {product.name_ar}
                  </h3>
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                    {product.description_ar}
                  </p>
                  
                  {/* Price */}
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-2xl font-bold text-orange-600" data-testid={`product-price-${product.id}`}>
                      {product.price} ر.س
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button 
                      onClick={() => openProductModal(product)}
                      className="flex-1 btn-primary text-sm py-2 flex items-center justify-center gap-2"
                      disabled={!product.in_stock}
                      data-testid={`add-to-cart-${product.id}`}
                    >
                      <ShoppingCart size={16} />
                      {product.in_stock ? 'إضافة للسلة' : 'نفدت الكمية'}
                    </button>
                    <button 
                      className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                      data-testid={`wishlist-${product.id}`}
                    >
                      <Heart size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16" data-testid="no-products">
            <p className="text-gray-500 text-lg">لا توجد منتجات في هذه الفئة حالياً</p>
          </div>
        )}
      </div>

      {/* Product Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" data-testid="product-modal">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="relative">
              <img 
                src={selectedProduct.image_url} 
                alt={selectedProduct.name_ar}
                className="w-full h-64 object-cover"
              />
              <button 
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 left-4 bg-white rounded-full p-2 shadow-lg"
                data-testid="close-modal"
              >
                ✕
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-2" data-testid="modal-product-name">
                {selectedProduct.name_ar}
              </h2>
              <p className="text-gray-600 mb-4">{selectedProduct.description_ar}</p>
              <p className="text-3xl font-bold text-orange-600 mb-6" data-testid="modal-product-price">
                {selectedProduct.price} ر.س
              </p>

              {/* Size Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">الحجم</label>
                <div className="flex gap-2 flex-wrap">
                  {selectedProduct.size.map(size => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-3 py-2 border rounded-lg ${
                        selectedSize === size 
                          ? 'bg-orange-600 text-white border-orange-600' 
                          : 'bg-white text-gray-700 border-gray-300 hover:border-orange-600'
                      }`}
                      data-testid={`size-${size}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">اللون</label>
                <div className="flex gap-2 flex-wrap">
                  {selectedProduct.colors.map(color => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-3 py-2 border rounded-lg ${
                        selectedColor === color 
                          ? 'bg-orange-600 text-white border-orange-600' 
                          : 'bg-white text-gray-700 border-gray-300 hover:border-orange-600'
                      }`}
                      data-testid={`color-${color}`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              {/* Add to Cart Button */}
              <button 
                onClick={() => handleAddToCart(selectedProduct)}
                className="w-full btn-primary py-3 text-lg flex items-center justify-center gap-2"
                disabled={!selectedProduct.in_stock || !selectedSize || !selectedColor}
                data-testid="modal-add-to-cart"
              >
                <ShoppingCart size={20} />
                {selectedProduct.in_stock ? 'إضافة إلى السلة' : 'نفدت الكمية'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductList;