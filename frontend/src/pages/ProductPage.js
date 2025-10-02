import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { mockProducts } from '../mock';
import { useCart } from '../context/CartContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import {
  ArrowRight,
  Heart,
  Share2,
  ShoppingBag,
  Star,
  Truck,
  RefreshCw,
  Shield,
  Minus,
  Plus
} from 'lucide-react';

const ProductPage = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    const foundProduct = mockProducts.find(p => p.id === parseInt(id));
    if (foundProduct) {
      setProduct(foundProduct);
      setSelectedSize(foundProduct.sizes[0]);
      setSelectedColor(foundProduct.colors[0]);
    }
  }, [id]);

  if (!product) {
    return (
      <div className="min-h-screen bg-[#FAF9F7] flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl text-[#2C2C2C] mb-4">المنتج غير موجود</div>
          <Link to="/">
            <Button className="bg-[#C4B5A0] hover:bg-[#B8A889]">
              العودة للرئيسية
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(product, selectedSize, selectedColor, quantity);
    toast.success('تمت إضافة المنتج إلى السلة', {
      description: `${product.name} - ${selectedSize} - ${selectedColor} - الكمية: ${quantity}`,
      duration: 3000,
    });
  };

  const discountPercentage = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  return (
    <div className="min-h-screen bg-[#FAF9F7]">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-[#8B7D6B] mb-8">
          <Link to="/" className="hover:text-[#C4B5A0] transition-colors">الرئيسية</Link>
          <ArrowRight className="h-4 w-4" />
          <span className="capitalize">{product.categoryAr}</span>
          <ArrowRight className="h-4 w-4" />
          <span className="text-[#2C2C2C] font-medium">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="aspect-square bg-white rounded-2xl overflow-hidden shadow-lg">
              <img
                src={product.images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Thumbnail Images */}
            <div className="grid grid-cols-4 gap-4">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`aspect-square rounded-lg overflow-hidden border-2 transition-all duration-300 ${
                    selectedImage === index 
                      ? 'border-[#C4B5A0] ring-2 ring-[#C4B5A0]/30' 
                      : 'border-gray-200 hover:border-[#C4B5A0]/50'
                  }`}
                >
                  <img
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Product Details */}
          <div className="space-y-8">
            {/* Product Title & Rating */}
            <div>
              <div className="text-sm text-[#C4B5A0] font-medium tracking-wide uppercase mb-2">
                {product.categoryAr}
              </div>
              <h1 className="text-3xl font-light text-[#2C2C2C] mb-4" style={{ fontFamily: 'serif' }}>
                {product.name}
              </h1>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-[#C4B5A0] fill-current" />
                  ))}
                </div>
                <span className="text-[#8B7D6B]">(24 تقييم)</span>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-center gap-4">
              <span className="text-3xl font-semibold text-[#2C2C2C]">
                ${product.price}
              </span>
              {product.originalPrice > product.price && (
                <>
                  <span className="text-xl text-[#8B7D6B] line-through">
                    ${product.originalPrice}
                  </span>
                  <Badge className="bg-[#C4B5A0] text-white">
                    وفر {discountPercentage}%
                  </Badge>
                </>
              )}
            </div>

            {/* Description */}
            <div className="prose prose-sm text-[#6B4E37]">
              <p>{product.description}</p>
            </div>

            {/* Size Selection */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-[#2C2C2C]">المقاس</label>
              <div className="flex flex-wrap gap-3">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 rounded-lg border-2 font-medium transition-all duration-300 ${
                      selectedSize === size
                        ? 'border-[#C4B5A0] bg-[#C4B5A0] text-white'
                        : 'border-[#D4C4B0] text-[#6B4E37] hover:border-[#C4B5A0]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Selection */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-[#2C2C2C]">اللون</label>
              <div className="flex flex-wrap gap-3">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 rounded-lg border-2 font-medium transition-all duration-300 ${
                      selectedColor === color
                        ? 'border-[#C4B5A0] bg-[#C4B5A0] text-white'
                        : 'border-[#D4C4B0] text-[#6B4E37] hover:border-[#C4B5A0]'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-[#2C2C2C]">الكمية</label>
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-[#D4C4B0] rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-3 hover:bg-[#F5F3F0] transition-colors duration-300"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 py-3 font-medium text-[#2C2C2C] min-w-12 text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-3 hover:bg-[#F5F3F0] transition-colors duration-300"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <span className="text-sm text-[#8B7D6B]">قطعة متوفرة</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <Button
                onClick={handleAddToCart}
                className="flex-1 bg-[#C4B5A0] hover:bg-[#B8A889] text-white py-4 text-lg font-medium rounded-lg transition-all duration-300 hover:shadow-lg"
              >
                <ShoppingBag className="h-5 w-5 ml-2" />
                إضافة إلى السلة
              </Button>
              
              <Button
                variant="outline"
                onClick={() => setIsLiked(!isLiked)}
                className={`p-4 border-2 rounded-lg transition-all duration-300 ${
                  isLiked 
                    ? 'border-red-300 bg-red-50 text-red-500' 
                    : 'border-[#D4C4B0] text-[#6B4E37] hover:border-[#C4B5A0]'
                }`}
              >
                <Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
              </Button>
              
              <Button
                variant="outline"
                className="p-4 border-2 border-[#D4C4B0] text-[#6B4E37] hover:border-[#C4B5A0] rounded-lg transition-all duration-300"
              >
                <Share2 className="h-5 w-5" />
              </Button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-[#D4C4B0]/30">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-[#F5F3F0] rounded-full flex items-center justify-center">
                  <Truck className="h-6 w-6 text-[#C4B5A0]" />
                </div>
                <div>
                  <div className="font-medium text-[#2C2C2C]">توصيل مجاني</div>
                  <div className="text-sm text-[#8B7D6B]">للطلبات أكثر من 200 ريال</div>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-[#F5F3F0] rounded-full flex items-center justify-center">
                  <RefreshCw className="h-6 w-6 text-[#C4B5A0]" />
                </div>
                <div>
                  <div className="font-medium text-[#2C2C2C]">إرجاع مجاني</div>
                  <div className="text-sm text-[#8B7D6B]">خلال 30 يوم</div>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-[#F5F3F0] rounded-full flex items-center justify-center">
                  <Shield className="h-6 w-6 text-[#C4B5A0]" />
                </div>
                <div>
                  <div className="font-medium text-[#2C2C2C]">ضمان الجودة</div>
                  <div className="text-sm text-[#8B7D6B]">منتجات أصلية 100%</div>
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

export default ProductPage;