import React, { useState } from 'react';
import { MapPin, Phone, Mail, Instagram, Facebook, MessageCircle, Clock, Send } from 'lucide-react';
import { toast } from 'sonner';

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate form submission
    setTimeout(() => {
      toast.success('تم إرسال رسالتك بنجاح! سنتواصل معك قريباً');
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      });
      setLoading(false);
    }, 2000);
  };

  const contactInfo = [
    {
      icon: <Phone size={24} />,
      title: 'الهاتف',
      details: '+966 50 123 4567',
      action: 'tel:+966501234567',
      color: 'text-blue-600 bg-blue-100'
    },
    {
      icon: <Mail size={24} />,
      title: 'البريد الإلكتروني',
      details: 'info@hamza-tiktok.com',
      action: 'mailto:info@hamza-tiktok.com',
      color: 'text-red-600 bg-red-100'
    },
    {
      icon: <MapPin size={24} />,
      title: 'العنوان',
      details: 'الرياض، المملكة العربية السعودية',
      action: 'https://maps.google.com',
      color: 'text-green-600 bg-green-100'
    },
    {
      icon: <Clock size={24} />,
      title: 'ساعات العمل',
      details: 'يومياً من 9 صباحاً - 11 مساءً',
      action: null,
      color: 'text-orange-600 bg-orange-100'
    }
  ];

  const socialMedia = [
    {
      name: 'إنستغرام',
      icon: <Instagram size={32} />,
      handle: '@hamza_tiktok_store',
      url: 'https://instagram.com/hamza_tiktok_store',
      color: 'bg-gradient-to-r from-purple-500 to-pink-500 text-white',
      followers: '12.5K متابع'
    },
    {
      name: 'فيسبوك',
      icon: <Facebook size={32} />,
      handle: 'متجر حمزة تيك توك',
      url: 'https://facebook.com/hamzatiktokstore',
      color: 'bg-blue-600 text-white',
      followers: '8.2K متابع'
    },
    {
      name: 'واتساب',
      icon: <MessageCircle size={32} />,
      handle: 'للتواصل المباشر',
      url: 'https://wa.me/966501234567?text=مرحباً، أريد الاستفسار عن المنتجات',
      color: 'bg-green-500 text-white',
      followers: 'متاح 24/7'
    }
  ];

  return (
    <div className="min-h-screen py-8 px-4 bg-gray-50">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12" data-testid="contact-header">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">تواصل معنا</h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            نحن هنا لمساعدتك! لا تتردد في التواصل معنا لأي استفسار أو طلب مساعدة
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 mb-12">
          {/* Contact Form */}
          <div className="card p-8" data-testid="contact-form">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">أرسل لنا رسالة</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">الاسم الكامل</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                    data-testid="contact-name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">رقم الهاتف</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                    data-testid="contact-phone"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">البريد الإلكتروني</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                  data-testid="contact-email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الموضوع</label>
                <select
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                  data-testid="contact-subject"
                >
                  <option value="">اختر الموضوع</option>
                  <option value="product-inquiry">استفسار عن المنتجات</option>
                  <option value="order-status">حالة الطلب</option>
                  <option value="shipping">الشحن والتوصيل</option>
                  <option value="return">الإرجاع والاستبدال</option>
                  <option value="complaint">شكوى</option>
                  <option value="suggestion">اقتراح</option>
                  <option value="other">أخرى</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الرسالة</label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  rows="6"
                  className="input-field"
                  placeholder="اكتب رسالتك هنا..."
                  required
                  data-testid="contact-message"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-3 flex items-center justify-center gap-2 disabled:opacity-50"
                data-testid="submit-contact-form"
              >
                {loading ? (
                  <div className="loading-spinner w-5 h-5"></div>
                ) : (
                  <Send size={18} />
                )}
                {loading ? 'جاري الإرسال...' : 'إرسال الرسالة'}
              </button>
            </form>
          </div>

          {/* Contact Information */}
          <div className="space-y-6">
            {/* Contact Details */}
            <div className="card p-8" data-testid="contact-info">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">معلومات التواصل</h2>
              
              <div className="space-y-4">
                {contactInfo.map((info, index) => (
                  <div key={index} className="flex items-center gap-4 p-4 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className={`p-3 rounded-full ${info.color}`}>
                      {info.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800">{info.title}</h3>
                      {info.action ? (
                        <a 
                          href={info.action}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gray-600 hover:text-orange-600 transition-colors"
                          data-testid={`contact-info-${index}`}
                        >
                          {info.details}
                        </a>
                      ) : (
                        <p className="text-gray-600">{info.details}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Business Hours */}
            <div className="card p-8" data-testid="business-hours">
              <h2 className="text-xl font-bold text-gray-800 mb-4">ساعات خدمة العملاء</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">السبت - الخميس:</span>
                  <span className="font-medium">9:00 ص - 11:00 م</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">الجمعة:</span>
                  <span className="font-medium">2:00 م - 11:00 م</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">الاستجابة عبر واتساب:</span>
                  <span className="font-medium text-green-600">24/7</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Social Media Section */}
        <div className="card p-8 text-center" data-testid="social-media-section">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">تابعنا على وسائل التواصل</h2>
          <p className="text-gray-600 mb-8">
            ابق على اطلاع بأحدث المنتجات والعروض الحصرية
          </p>
          
          <div className="grid md:grid-cols-3 gap-6">
            {socialMedia.map((platform, index) => (
              <a
                key={index}
                href={platform.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`${platform.color} p-6 rounded-2xl hover:scale-105 transition-transform duration-300 shadow-lg`}
                data-testid={`social-platform-${index}`}
              >
                <div className="flex flex-col items-center space-y-3">
                  {platform.icon}
                  <div>
                    <h3 className="font-bold text-lg">{platform.name}</h3>
                    <p className="opacity-90 text-sm">{platform.handle}</p>
                    <p className="opacity-75 text-xs mt-1">{platform.followers}</p>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* FAQ Preview */}
        <div className="card p-8 mt-8" data-testid="faq-preview">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">أسئلة شائعة</h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="p-4 bg-orange-50 rounded-lg">
                <h4 className="font-semibold text-gray-800 mb-2">كم يستغرق الشحن؟</h4>
                <p className="text-sm text-gray-600">عادة ما يستغرق الشحن 2-3 أيام عمل داخل الرياض و 3-5 أيام للمدن الأخرى.</p>
              </div>
              
              <div className="p-4 bg-orange-50 rounded-lg">
                <h4 className="font-semibold text-gray-800 mb-2">هل يمكنني إرجاع المنتج؟</h4>
                <p className="text-sm text-gray-600">نعم، يمكنك إرجاع المنتج خلال 14 يوم من تاريخ الاستلام بحالته الأصلية.</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="p-4 bg-orange-50 rounded-lg">
                <h4 className="font-semibold text-gray-800 mb-2">ما هي وسائل الدفع المتاحة؟</h4>
                <p className="text-sm text-gray-600">نقبل الدفع عند الاستلام، التحويل البنكي، وبطاقات الائتمان.</p>
              </div>
              
              <div className="p-4 bg-orange-50 rounded-lg">
                <h4 className="font-semibold text-gray-800 mb-2">كيف أتابع طلبي؟</h4>
                <p className="text-sm text-gray-600">يمكنك متابعة طلبك من خلال رقم الطلب أو التواصل معنا مباشرة.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;