import React, { useState } from 'react';
import { mockProducts, mockCategories, mockStoreInfo } from '../mock';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import HeroSection from '../components/HeroSection';
import { Button } from '../components/ui/button';
import { ArrowLeft, Star, ShoppingBag } from 'lucide-react';

const HomePage = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  const filteredProducts = selectedCategory === 'all' 
    ? mockProducts 
    : mockProducts.filter(product => product.category === selectedCategory);

  const featuredProducts = mockProducts.filter(product => product.featured);

  return (
    <div className="min-h-screen bg-[#FAF9F7]">
      <Header />
      
      {/* Hero Section */}
      <HeroSection />

      {/* Featured Products Section */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-light text-[#2C2C2C] mb-4" style={{ fontFamily: 'serif' }}>
              منتجاتنا المميزة
            </h2>
            <div className="w-24 h-0.5 bg-[#C4B5A0] mx-auto mb-6"></div>
            <p className="text-[#8B7D6B] text-lg max-w-2xl mx-auto">
              اكتشف مجموعتنا المختارة بعناية من أجود الملابس العصرية
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="text-center">
            <Button 
              className="bg-[#C4B5A0] hover:bg-[#B8A889] text-white px-8 py-3 text-sm font-medium tracking-wide rounded-md transition-all duration-300"
            >
              عرض جميع المنتجات
              <ArrowLeft className="mr-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-[#F5F3F0]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-light text-[#2C2C2C] mb-4" style={{ fontFamily: 'serif' }}>
              تسوق حسب الفئة
            </h2>
            <div className="w-24 h-0.5 bg-[#C4B5A0] mx-auto mb-6"></div>
          </div>

          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {mockCategories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.slug ? "default" : "outline"}
                onClick={() => setSelectedCategory(category.slug)}
                className={`px-6 py-3 rounded-full text-sm font-medium tracking-wide transition-all duration-300 ${
                  selectedCategory === category.slug
                    ? 'bg-[#C4B5A0] text-white hover:bg-[#B8A889]'
                    : 'border-[#C4B5A0] text-[#C4B5A0] hover:bg-[#C4B5A0] hover:text-white'
                }`}
              >
                {category.name}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-[#2C2C2C] text-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="space-y-4">
              <div className="text-4xl font-light text-[#C4B5A0]">10,000+</div>
              <div className="text-lg text-[#D4C4B0]">عميل راضٍ</div>
              <div className="flex justify-center">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 text-[#C4B5A0] fill-current" />
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <div className="text-4xl font-light text-[#C4B5A0]">500+</div>
              <div className="text-lg text-[#D4C4B0]">منتج عصري</div>
              <ShoppingBag className="h-8 w-8 text-[#C4B5A0] mx-auto" />
            </div>
            <div className="space-y-4">
              <div className="text-4xl font-light text-[#C4B5A0]">24/7</div>
              <div className="text-lg text-[#D4C4B0]">دعم العملاء</div>
              <div className="w-8 h-8 bg-[#C4B5A0] rounded-full mx-auto flex items-center justify-center">
                <div className="w-4 h-4 bg-white rounded-full animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HomePage;