import React from 'react';
import { Link } from 'react-router-dom';
import { mockStoreInfo } from '../mock';
import { 
  Phone, 
  Mail, 
  MapPin,
  Instagram,
  MessageCircle,
  Zap
} from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#2C2C2C] text-white">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="space-y-6">
            <div className="text-3xl font-light" style={{ fontFamily: 'serif' }}>
              hamza <span className="text-[#C4B5A0]">tiktok</span>
            </div>
            <p className="text-[#D4C4B0] leading-relaxed">
              متجر الملابس العصرية والأنيقة. نقدم أجود المنتجات بأفضل الأسعار مع خدمة عملاء مميزة.
            </p>
            <div className="flex gap-4">
              <a 
                href={`https://instagram.com/${mockStoreInfo.social.instagram.replace('@', '')}`}
                className="w-10 h-10 bg-[#C4B5A0] rounded-full flex items-center justify-center hover:bg-[#B8A889] transition-colors duration-300"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Instagram className="h-5 w-5 text-white" />
              </a>
              <a 
                href={`https://tiktok.com/@${mockStoreInfo.social.tiktok.replace('@', '')}`}
                className="w-10 h-10 bg-[#C4B5A0] rounded-full flex items-center justify-center hover:bg-[#B8A889] transition-colors duration-300"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Zap className="h-5 w-5 text-white" />
              </a>
              <a 
                href={`https://snapchat.com/add/${mockStoreInfo.social.snapchat.replace('@', '')}`}
                className="w-10 h-10 bg-[#C4B5A0] rounded-full flex items-center justify-center hover:bg-[#B8A889] transition-colors duration-300"
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-5 w-5 text-white" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-[#C4B5A0]">روابط سريعة</h3>
            <ul className="space-y-3">
              <li>
                <Link to="/" className="text-[#D4C4B0] hover:text-[#C4B5A0] transition-colors duration-300">
                  الرئيسية
                </Link>
              </li>
              <li>
                <Link to="/category/men" className="text-[#D4C4B0] hover:text-[#C4B5A0] transition-colors duration-300">
                  رجالي
                </Link>
              </li>
              <li>
                <Link to="/category/women" className="text-[#D4C4B0] hover:text-[#C4B5A0] transition-colors duration-300">
                  نسائي
                </Link>
              </li>
              <li>
                <Link to="/category/kids" className="text-[#D4C4B0] hover:text-[#C4B5A0] transition-colors duration-300">
                  أطفال
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-[#D4C4B0] hover:text-[#C4B5A0] transition-colors duration-300">
                  من نحن
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-[#C4B5A0]">خدمة العملاء</h3>
            <ul className="space-y-3">
              <li>
                <Link to="/contact" className="text-[#D4C4B0] hover:text-[#C4B5A0] transition-colors duration-300">
                  اتصل بنا
                </Link>
              </li>
              <li>
                <Link to="/shipping" className="text-[#D4C4B0] hover:text-[#C4B5A0] transition-colors duration-300">
                  الشحن والتوصيل
                </Link>
              </li>
              <li>
                <Link to="/returns" className="text-[#D4C4B0] hover:text-[#C4B5A0] transition-colors duration-300">
                  سياسة الإرجاع
                </Link>
              </li>
              <li>
                <Link to="/size-guide" className="text-[#D4C4B0] hover:text-[#C4B5A0] transition-colors duration-300">
                  دليل المقاسات
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-[#D4C4B0] hover:text-[#C4B5A0] transition-colors duration-300">
                  الأسئلة الشائعة
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-[#C4B5A0]">تواصل معنا</h3>
            <ul className="space-y-4">
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-[#C4B5A0]" />
                <span className="text-[#D4C4B0]">{mockStoreInfo.phone}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-[#C4B5A0]" />
                <span className="text-[#D4C4B0]">{mockStoreInfo.email}</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#C4B5A0] mt-1" />
                <span className="text-[#D4C4B0]">{mockStoreInfo.address}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Newsletter Section */}
      <div className="bg-[#1F1F1F] border-t border-[#3F3F3F]">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-lg font-medium text-[#C4B5A0] mb-2">اشترك في النشرة الإخبارية</h3>
              <p className="text-[#D4C4B0]">احصل على أحدث العروض والمنتجات الجديدة</p>
            </div>
            <div className="flex gap-3">
              <input
                type="email"
                placeholder="أدخل بريدك الإلكتروني"
                className="px-4 py-2 bg-white/10 border border-[#C4B5A0]/30 rounded-md text-white placeholder-[#D4C4B0] focus:outline-none focus:border-[#C4B5A0] min-w-64"
              />
              <button className="px-6 py-2 bg-[#C4B5A0] hover:bg-[#B8A889] text-white rounded-md transition-colors duration-300">
                اشترك
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-[#0F0F0F] border-t border-[#3F3F3F]">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-[#8B7D6B]">
            <p>
              © {currentYear} hamza tiktok. جميع الحقوق محفوظة.
            </p>
            <div className="flex gap-6">
              <Link to="/privacy" className="hover:text-[#C4B5A0] transition-colors duration-300">
                سياسة الخصوصية
              </Link>
              <Link to="/terms" className="hover:text-[#C4B5A0] transition-colors duration-300">
                الشروط والأحكام
              </Link>
              <Link to="/cookies" className="hover:text-[#C4B5A0] transition-colors duration-300">
                ملفات تعريف الارتباط
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;