import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Instagram, Facebook, MessageCircle } from 'lucide-react';

const Footer = () => {
  const socialLinks = [
    {
      name: 'إنستغرام',
      icon: <Instagram size={24} />,
      url: 'https://instagram.com/hamza_tiktok_store',
      color: 'hover:text-pink-500'
    },
    {
      name: 'فيسبوك', 
      icon: <Facebook size={24} />,
      url: 'https://facebook.com/hamzatiktokstore',
      color: 'hover:text-blue-500'
    },
    {
      name: 'واتساب',
      icon: <MessageCircle size={24} />,
      url: 'https://wa.me/966501234567?text=مرحباً، أريد الاستفسار عن المنتجات',
      color: 'hover:text-green-500'
    }
  ];

  const quickLinks = [
    { name: 'الرئيسية', path: '/' },
    { name: 'ملابس رجالية', path: '/products/men' },
    { name: 'ملابس نسائية', path: '/products/women' },
    { name: 'ملابس أطفال', path: '/products/kids' }
  ];

  const supportLinks = [
    { name: 'اتصل بنا', path: '/contact' },
    { name: 'الشحن والتوصيل', path: '/shipping' },
    { name: 'سياسة الإرجاع', path: '/returns' },
    { name: 'الأسئلة الشائعة', path: '/faq' }
  ];

  return (
    <footer className="bg-gray-900 text-white" data-testid="footer">
      <div className="container mx-auto px-4 py-12">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          
          {/* Brand Section */}
          <div className="space-y-4" data-testid="footer-brand">
            <div className="flex items-center space-x-reverse space-x-3">
              <img 
                src="https://customer-assets.emergentagent.com/job_hamza-store/artifacts/mqbse0se_22a0f8fce057db72e18ac05df9227763_0.jpeg" 
                alt="حمزة تيك توك" 
                className="h-12 w-12 rounded-full object-cover border-2 border-orange-300"
              />
              <div>
                <h3 className="text-xl font-bold">حمزة تيك توك</h3>
                <p className="text-sm text-gray-300">متجر الملابس المحترف</p>
              </div>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">
              نقدم لك أحدث صيحات الموضة والأناقة بجودة عالية وأسعار مناسبة. تسوق معنا واكتشف عالماً من الأناقة والجمال.
            </p>
            
            {/* Social Media Links */}
            <div className="flex space-x-reverse space-x-4">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`text-gray-300 transition-colors duration-300 ${social.color}`}
                  title={social.name}
                  data-testid={`social-${social.name.toLowerCase()}`}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4" data-testid="footer-quick-links">
            <h4 className="text-lg font-semibold text-orange-400">روابط سريعة</h4>
            <ul className="space-y-2">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <Link 
                    to={link.path}
                    className="text-gray-300 hover:text-orange-400 transition-colors duration-300 text-sm"
                    data-testid={`quick-link-${index}`}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div className="space-y-4" data-testid="footer-support">
            <h4 className="text-lg font-semibold text-orange-400">خدمة العملاء</h4>
            <ul className="space-y-2">
              {supportLinks.map((link, index) => (
                <li key={index}>
                  <Link 
                    to={link.path}
                    className="text-gray-300 hover:text-orange-400 transition-colors duration-300 text-sm"
                    data-testid={`support-link-${index}`}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4" data-testid="footer-contact">
            <h4 className="text-lg font-semibold text-orange-400">تواصل معنا</h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-reverse space-x-3 text-sm">
                <MapPin size={16} className="text-orange-400 flex-shrink-0" />
                <span className="text-gray-300">الرياض، المملكة العربية السعودية</span>
              </div>
              <div className="flex items-center space-x-reverse space-x-3 text-sm">
                <Phone size={16} className="text-orange-400 flex-shrink-0" />
                <a 
                  href="tel:+966501234567" 
                  className="text-gray-300 hover:text-orange-400 transition-colors"
                  data-testid="phone-link"
                >
                  +966 50 123 4567
                </a>
              </div>
              <div className="flex items-center space-x-reverse space-x-3 text-sm">
                <Mail size={16} className="text-orange-400 flex-shrink-0" />
                <a 
                  href="mailto:info@hamza-tiktok.com" 
                  className="text-gray-300 hover:text-orange-400 transition-colors"
                  data-testid="email-link"
                >
                  info@hamza-tiktok.com
                </a>
              </div>
            </div>

            {/* WhatsApp Button */}
            <a
              href="https://wa.me/966501234567?text=مرحباً، أريد الاستفسار عن المنتجات"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-300 text-sm"
              data-testid="whatsapp-footer-button"
            >
              <MessageCircle size={16} />
              راسلنا على واتساب
            </a>
          </div>
        </div>

        {/* Newsletter Subscription */}
        <div className="border-t border-gray-700 pt-8 mb-8" data-testid="newsletter-section">
          <div className="text-center max-w-2xl mx-auto">
            <h4 className="text-xl font-semibold mb-4">اشترك في النشرة الإخبارية</h4>
            <p className="text-gray-300 mb-6 text-sm">
              احصل على آخر العروض والمنتجات الجديدة مباشرة في بريدك الإلكتروني
            </p>
            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="أدخل بريدك الإلكتروني"
                className="flex-1 px-4 py-3 rounded-lg bg-gray-800 text-white border border-gray-600 focus:border-orange-400 focus:outline-none transition-colors"
                data-testid="newsletter-email"
              />
              <button 
                className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg transition-colors duration-300 font-medium"
                data-testid="newsletter-subscribe"
              >
                اشتراك
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 pt-8 text-center" data-testid="footer-bottom">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-gray-400 text-sm">
              © 2024 متجر حمزة تيك توك. جميع الحقوق محفوظة.
            </p>
            <div className="flex space-x-reverse space-x-6 text-sm">
              <Link to="/privacy" className="text-gray-400 hover:text-orange-400 transition-colors">
                سياسة الخصوصية
              </Link>
              <Link to="/terms" className="text-gray-400 hover:text-orange-400 transition-colors">
                الشروط والأحكام
              </Link>
              <Link to="/sitemap" className="text-gray-400 hover:text-orange-400 transition-colors">
                خريطة الموقع
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;