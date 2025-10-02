import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  ShoppingBag, 
  User, 
  Search, 
  Menu, 
  X,
  Heart,
  Phone,
  Mail
} from 'lucide-react';

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { getTotalItems } = useCart();

  const navigation = [
    { name: 'الرئيسية', href: '/', nameEn: 'Home' },
    { name: 'رجالي', href: '/category/men', nameEn: 'Men' },
    { name: 'نسائي', href: '/category/women', nameEn: 'Women' },
    { name: 'أطفال', href: '/category/kids', nameEn: 'Kids' },
    { name: 'إكسسوارات', href: '/category/accessories', nameEn: 'Accessories' }
  ];

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-[#D4C4B0]/30 sticky top-0 z-50">
      {/* Top Bar */}
      <div className="bg-[#2C2C2C] text-white py-2">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center text-sm">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              <span>+966501234567</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              <span>info@hamzatiktok.com</span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <span className="text-[#C4B5A0]">توصيل مجاني للطلبات أكثر من 200 ريال</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0">
            <div className="text-2xl font-light text-[#2C2C2C]" style={{ fontFamily: 'serif' }}>
              hamza <span className="text-[#C4B5A0]">tiktok</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8 space-x-reverse">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className="text-[#2C2C2C] hover:text-[#C4B5A0] transition-colors duration-300 font-medium tracking-wide"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-4">
            {/* Search */}
            <Button variant="ghost" size="sm" className="text-[#2C2C2C] hover:text-[#C4B5A0] hover:bg-[#F5F3F0]">
              <Search className="h-5 w-5" />
            </Button>

            {/* Wishlist */}
            <Button variant="ghost" size="sm" className="text-[#2C2C2C] hover:text-[#C4B5A0] hover:bg-[#F5F3F0]">
              <Heart className="h-5 w-5" />
            </Button>

            {/* User Account */}
            <Button variant="ghost" size="sm" className="text-[#2C2C2C] hover:text-[#C4B5A0] hover:bg-[#F5F3F0]">
              <User className="h-5 w-5" />
            </Button>

            {/* Cart */}
            <Link to="/cart">
              <Button variant="ghost" size="sm" className="text-[#2C2C2C] hover:text-[#C4B5A0] hover:bg-[#F5F3F0] relative">
                <ShoppingBag className="h-5 w-5" />
                {getTotalItems() > 0 && (
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center bg-[#C4B5A0] text-white text-xs">
                    {getTotalItems()}
                  </Badge>
                )}
              </Button>
            </Link>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden text-[#2C2C2C] hover:text-[#C4B5A0]"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-[#D4C4B0]/30">
          <div className="px-4 py-6 space-y-4">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className="block text-[#2C2C2C] hover:text-[#C4B5A0] transition-colors duration-300 font-medium py-2 border-b border-[#F5F3F0] last:border-0"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;