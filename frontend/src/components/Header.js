import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppContext } from '@/App';
import { ShoppingCart, User, LogOut, Menu, X } from 'lucide-react';

const Header = () => {
  const { user, cart, logout } = useContext(AppContext);
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const cartCount = cart.length;

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-orange-100 shadow-sm">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo and Brand */}
          <Link to="/" className="flex items-center space-x-reverse space-x-3 hover:opacity-80 transition-opacity">
            <img 
              src="https://customer-assets.emergentagent.com/job_hamza-store/artifacts/mqbse0se_22a0f8fce057db72e18ac05df9227763_0.jpeg" 
              alt="حمزة تيك توك" 
              className="h-12 w-12 rounded-full object-cover border-2 border-orange-200"
            />
            <div>
              <h1 className="text-xl font-bold text-gray-800">حمزة تيك توك</h1>
              <p className="text-xs text-orange-600">متجر الملابس المحترف</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-reverse space-x-8">
            <Link to="/" className="text-gray-700 hover:text-orange-600 font-medium transition-colors" data-testid="home-link">
              الرئيسية
            </Link>
            <Link to="/products/men" className="text-gray-700 hover:text-orange-600 font-medium transition-colors" data-testid="men-category-link">
              ملابس رجالية
            </Link>
            <Link to="/products/women" className="text-gray-700 hover:text-orange-600 font-medium transition-colors" data-testid="women-category-link">
              ملابس نسائية
            </Link>
            <Link to="/products/kids" className="text-gray-700 hover:text-orange-600 font-medium transition-colors" data-testid="kids-category-link">
              ملابس أطفال
            </Link>
            <Link to="/contact" className="text-gray-700 hover:text-orange-600 font-medium transition-colors" data-testid="contact-link">
              تواصل معنا
            </Link>
          </nav>

          {/* User Actions */}
          <div className="flex items-center space-x-reverse space-x-4">
            {/* Cart */}
            <Link 
              to="/cart" 
              className="relative p-2 text-gray-700 hover:text-orange-600 transition-colors"
              data-testid="cart-button"
            >
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="cart-counter" data-testid="cart-count">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Menu */}
            {user ? (
              <div className="flex items-center space-x-reverse space-x-3">
                <span className="text-sm text-gray-600 hidden sm:block" data-testid="user-welcome">
                  أهلاً {user.username}
                </span>
                {user.is_admin && (
                  <Link 
                    to="/admin" 
                    className="text-sm bg-orange-100 text-orange-700 px-3 py-1 rounded-full hover:bg-orange-200 transition-colors"
                    data-testid="admin-panel-link"
                  >
                    لوحة الإدارة
                  </Link>
                )}
                <button 
                  onClick={handleLogout}
                  className="p-2 text-gray-700 hover:text-red-600 transition-colors"
                  title="تسجيل الخروج"
                  data-testid="logout-button"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <Link 
                to="/auth" 
                className="flex items-center space-x-reverse space-x-1 text-orange-600 hover:text-orange-700 font-medium"
                data-testid="login-link"
              >
                <User size={18} />
                <span>دخول</span>
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-gray-700"
              data-testid="mobile-menu-button"
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="md:hidden mt-4 pb-4 border-t border-orange-100 pt-4" data-testid="mobile-menu">
            <div className="flex flex-col space-y-2">
              <Link 
                to="/" 
                className="block py-2 text-gray-700 hover:text-orange-600 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                الرئيسية
              </Link>
              <Link 
                to="/products/men" 
                className="block py-2 text-gray-700 hover:text-orange-600 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                ملابس رجالية
              </Link>
              <Link 
                to="/products/women" 
                className="block py-2 text-gray-700 hover:text-orange-600 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                ملابس نسائية
              </Link>
              <Link 
                to="/products/kids" 
                className="block py-2 text-gray-700 hover:text-orange-600 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                ملابس أطفال
              </Link>
              <Link 
                to="/contact" 
                className="block py-2 text-gray-700 hover:text-orange-600 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                تواصل معنا
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;