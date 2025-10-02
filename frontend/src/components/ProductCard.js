import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  Heart, 
  ShoppingBag, 
  Eye,
  Star
} from 'lucide-react';
import { toast } from 'sonner';

const ProductCard = ({ product }) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const { addToCart } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Add with default size and color
    addToCart(product, product.sizes[0], product.colors[0], 1);
    
    toast.success('تمت إضافة المنتج إلى السلة', {
      description: `${product.name} - ${product.sizes[0]} - ${product.colors[0]}`,
      duration: 3000,
    });
  };

  const handleLike = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsLiked(!isLiked);
    
    if (!isLiked) {
      toast.success('تمت إضافة المنتج إلى المفضلة');
    } else {
      toast('تم إزالة المنتج من المفضلة');
    }
  };

  const discountPercentage = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  return (
    <div 
      className="group relative bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-500 overflow-hidden border border-[#F5F3F0] hover:border-[#C4B5A0]/30"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/product/${product.id}`}>
        {/* Product Image */}
        <div className="relative aspect-[4/5] overflow-hidden">
          <img
            src={isHovered && product.images[1] ? product.images[1] : product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110"
          />
          
          {/* Discount Badge */}
          {product.discount > 0 && (
            <Badge className="absolute top-3 left-3 bg-[#C4B5A0] text-white hover:bg-[#B8A889]">
              -{discountPercentage}%
            </Badge>
          )}

          {/* Quick Actions */}
          <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
            <Button
              size="sm"
              variant="ghost"
              className={`h-9 w-9 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white ${
                isLiked ? 'text-red-500' : 'text-[#6B4E37]'
              } hover:scale-110 transition-all duration-300`}
              onClick={handleLike}
            >
              <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
            </Button>
            
            <Button
              size="sm"
              variant="ghost"
              className="h-9 w-9 rounded-full bg-white/90 backdrop-blur-sm text-[#6B4E37] hover:bg-white hover:scale-110 transition-all duration-300"
            >
              <Eye className="h-4 w-4" />
            </Button>
          </div>

          {/* Quick Add to Cart */}
          <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
            <Button
              onClick={handleAddToCart}
              className="w-full bg-[#C4B5A0] hover:bg-[#B8A889] text-white rounded-lg h-10 font-medium transition-all duration-300 hover:shadow-lg"
            >
              <ShoppingBag className="h-4 w-4 ml-2" />
              إضافة للسلة
            </Button>
          </div>
        </div>

        {/* Product Info */}
        <div className="p-6">
          {/* Category */}
          <div className="text-xs text-[#8B7D6B] font-medium tracking-wide uppercase mb-2">
            {product.categoryAr}
          </div>

          {/* Product Name */}
          <h3 className="text-lg font-medium text-[#2C2C2C] mb-2 group-hover:text-[#C4B5A0] transition-colors duration-300 line-clamp-2">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1 mb-3">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                className="h-4 w-4 text-[#C4B5A0] fill-current" 
              />
            ))}
            <span className="text-sm text-[#8B7D6B] mr-2">(24)</span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-3 mb-4">
            <span className="text-xl font-semibold text-[#2C2C2C]">
              ${product.price}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-sm text-[#8B7D6B] line-through">
                ${product.originalPrice}
              </span>
            )}
          </div>

          {/* Available Sizes Preview */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#8B7D6B]">المقاسات:</span>
            <div className="flex gap-1">
              {product.sizes.slice(0, 3).map((size) => (
                <span 
                  key={size}
                  className="text-xs px-2 py-1 bg-[#F5F3F0] text-[#6B4E37] rounded border border-[#D4C4B0]"
                >
                  {size}
                </span>
              ))}
              {product.sizes.length > 3 && (
                <span className="text-xs text-[#8B7D6B]">+{product.sizes.length - 3}</span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;