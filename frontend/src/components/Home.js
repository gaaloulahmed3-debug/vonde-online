import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AppContext } from '@/App';
import { ArrowLeft, Star, TrendingUp, Users, Shield } from 'lucide-react';

const Home = () => {
  const { products } = useContext(AppContext);
  
  // Get featured products (first 3 products)
  const featuredProducts = products.slice(0, 3);

  const categories = [
    {
      id: 'men',
      name: 'ملابس رجالية',
      name_ar: 'مجموعة الرجال',
      description: 'أحدث صيحات الموضة الرجالية',
      image: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NjZ8MHwxfHNlYXJjaHwxfHx0cmVuZHklMjBhcHBhcmVsfGVufDB8fHx8MTc1OTQxOTEyNnww&ixlib=rb-4.1.0&q=85',
      color: 'from-blue-500 to-blue-700'
    },
    {
      id: 'women',
      name: 'ملابس نسائية',
      name_ar: 'مجموعة السيدات',
      description: 'أناقة وجمال لا محدود',
      image: 'https://images.unsplash.com/photo-1532453288672-3a27e9be9efd?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzV8MHwxfHNlYXJjaHwzfHxmYXNoaW9uJTIwc3RvcmV8ZW58MHx8fHwxNzU5NDE5MTEzfDA&ixlib=rb-4.1.0&q=85',
      color: 'from-pink-500 to-rose-600'
    },
    {
      id: 'kids',
      name: 'ملابس أطفال',
      name_ar: 'مجموعة الأطفال',
      description: 'ملابس مريحة وملونة للصغار',
      image: 'https://images.unsplash.com/photo-1609709295948-17d77cb2a69b?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHwzfHxjbG90aGluZyUyMGNvbGxlY3Rpb258ZW58MHx8fHwxNzU5NDE5MTE5fDA&ixlib=rb-4.1.0&q=85',
      color: 'from-green-500 to-emerald-600'
    }
  ];

  const features = [
    {
      icon: <Star className="w-6 h-6" />,
      title: 'جودة مميزة',
      description: 'منتجات عالية الجودة من أفضل الماركات'
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: 'أحدث الصيحات',
      description: 'نواكب أحدث صيحات الموضة العالمية'
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: 'خدمة عملاء مميزة',
      description: 'فريق دعم متاح 24/7 لخدمتكم'
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: 'ضمان الجودة',
      description: 'ضمان شامل على جميع المنتجات'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="hero-gradient py-20 px-4" data-testid="hero-section">
        <div className="container mx-auto text-center">
          <div className="animate-fade-in-up">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-6">
              متجر <span className="text-orange-600">حمزة تيك توك</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed">
              اكتشف أحدث صيحات الموضة والأناقة في عالم الملابس. جودة عالية، أسعار مناسبة، وخدمة مميزة
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link 
                to="/products/men" 
                className="btn-primary px-8 py-4 text-lg inline-flex items-center gap-2"
                data-testid="shop-now-button"
              >
                تسوق الآن
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <Link 
                to="/products/women" 
                className="btn-secondary px-8 py-4 text-lg"
                data-testid="explore-collections-button"
              >
                استكشف المجموعات
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 px-4 bg-white" data-testid="categories-section">
        <div className="container mx-auto">
          <h2 className="text-4xl font-bold text-center text-gray-800 mb-12">
            تسوق حسب الفئة
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {categories.map((category, index) => (
              <Link 
                key={category.id}
                to={`/products/${category.id}`}
                className="group card overflow-hidden animate-fade-in-up"
                style={{animationDelay: `${index * 0.2}s`}}
                data-testid={`category-${category.id}`}
              >
                <div className="relative h-64 overflow-hidden">
                  <img 
                    src={category.image} 
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${category.color} opacity-60 group-hover:opacity-40 transition-opacity`}></div>
                  <div className="absolute inset-0 flex flex-col justify-end p-6 text-white">
                    <h3 className="text-2xl font-bold mb-2">{category.name}</h3>
                    <p className="text-sm opacity-90">{category.description}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="py-20 px-4 bg-gray-50" data-testid="featured-products-section">
          <div className="container mx-auto">
            <h2 className="text-4xl font-bold text-center text-gray-800 mb-12">
              منتجات مميزة
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {featuredProducts.map((product, index) => (
                <div 
                  key={product.id}
                  className="card p-6 animate-fade-in-up"
                  style={{animationDelay: `${index * 0.2}s`}}
                  data-testid={`featured-product-${index}`}
                >
                  <div className="relative overflow-hidden rounded-lg mb-4">
                    <img 
                      src={product.image_url} 
                      alt={product.name_ar}
                      className="w-full h-48 object-cover product-image"
                    />
                    <div className="absolute top-2 right-2 bg-orange-600 text-white px-2 py-1 rounded text-xs font-bold">
                      مميز
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">{product.name_ar}</h3>
                  <p className="text-gray-600 text-sm mb-4">{product.description_ar}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-orange-600">{product.price} ر.س</span>
                    <Link 
                      to={`/products/${product.category}`}
                      className="btn-primary text-sm px-4 py-2"
                    >
                      عرض التفاصيل
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="py-20 px-4 bg-white" data-testid="features-section">
        <div className="container mx-auto">
          <h2 className="text-4xl font-bold text-center text-gray-800 mb-12">
            لماذا تختار متجر حمزة تيك توك؟
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="text-center card p-8 animate-fade-in-up"
                style={{animationDelay: `${index * 0.2}s`}}
                data-testid={`feature-${index}`}
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 text-orange-600 rounded-full mb-4 mx-auto">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-orange-500 to-amber-500" data-testid="cta-section">
        <div className="container mx-auto text-center text-white">
          <h2 className="text-4xl font-bold mb-6">
            ابدأ رحلة التسوق معنا اليوم
          </h2>
          <p className="text-xl mb-8 opacity-90">
            انضم لآلاف العملاء السعداء واكتشف تجربة تسوق فريدة
          </p>
          <Link 
            to="/auth" 
            className="inline-block bg-white text-orange-600 px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-100 transition-colors"
            data-testid="register-cta-button"
          >
            إنشاء حساب جديد
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;