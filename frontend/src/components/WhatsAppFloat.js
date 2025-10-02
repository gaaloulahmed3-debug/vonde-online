import React, { useState, useEffect } from 'react';
import { MessageCircle, X } from 'lucide-react';

const WhatsAppFloat = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // Show/hide based on scroll position
  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
        setIsExpanded(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const whatsappNumber = '966501234567';
  const defaultMessage = 'مرحباً! أريد الاستفسار عن المنتجات المتاحة في متجر حمزة تيك توك';

  const handleWhatsAppClick = () => {
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(defaultMessage)}`;
    window.open(url, '_blank');
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-6 left-6 z-50" data-testid="whatsapp-float">
      {/* Expanded Chat Box */}
      {isExpanded && (
        <div className="mb-4 bg-white rounded-2xl shadow-2xl border border-gray-200 w-80 animate-fade-in-up" data-testid="whatsapp-chat-box">
          {/* Header */}
          <div className="bg-green-600 text-white p-4 rounded-t-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <img 
                  src="https://customer-assets.emergentagent.com/job_hamza-store/artifacts/mqbse0se_22a0f8fce057db72e18ac05df9227763_0.jpeg" 
                  alt="حمزة تيك توك" 
                  className="w-10 h-10 rounded-full object-cover border-2 border-white"
                />
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
              </div>
              <div>
                <h4 className="font-semibold text-sm">متجر حمزة تيك توك</h4>
                <p className="text-xs opacity-90">متاح الآن - نرد عادة خلال دقائق</p>
              </div>
            </div>
            <button
              onClick={toggleExpanded}
              className="text-white hover:bg-green-700 rounded-full p-1 transition-colors"
              data-testid="close-whatsapp-chat"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div className="p-4 bg-gray-50 space-y-3 max-h-60 overflow-y-auto">
            <div className="flex items-start gap-2">
              <img 
                src="https://customer-assets.emergentagent.com/job_hamza-store/artifacts/mqbse0se_22a0f8fce057db72e18ac05df9227763_0.jpeg" 
                alt="حمزة تيك توك" 
                className="w-8 h-8 rounded-full object-cover flex-shrink-0"
              />
              <div className="bg-white rounded-lg rounded-tl-none p-3 shadow-sm max-w-xs">
                <p className="text-sm text-gray-800">
                  🛍️ مرحباً بك في متجر حمزة تيك توك!
                </p>
                <p className="text-xs text-gray-500 mt-1">الآن</p>
              </div>
            </div>
            
            <div className="flex items-start gap-2">
              <img 
                src="https://customer-assets.emergentagent.com/job_hamza-store/artifacts/mqbse0se_22a0f8fce057db72e18ac05df9227763_0.jpeg" 
                alt="حمزة تيك توك" 
                className="w-8 h-8 rounded-full object-cover flex-shrink-0"
              />
              <div className="bg-white rounded-lg rounded-tl-none p-3 shadow-sm max-w-xs">
                <p className="text-sm text-gray-800">
                  كيف يمكنني مساعدتك اليوم؟ 
                  <br />
                  ✅ استفسار عن المنتجات
                  <br />
                  ✅ معرفة الأسعار والعروض
                  <br />
                  ✅ الشحن والتوصيل
                </p>
                <p className="text-xs text-gray-500 mt-1">الآن</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="p-4 border-t border-gray-200 space-y-2">
            <button
              onClick={handleWhatsAppClick}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-medium transition-colors duration-300 flex items-center justify-center gap-2"
              data-testid="start-whatsapp-chat"
            >
              <MessageCircle size={18} />
              ابدأ المحادثة
            </button>
            <div className="text-center">
              <span className="text-xs text-gray-500">
                أو اتصل بنا على: 
                <a href="tel:+966501234567" className="text-green-600 font-medium mr-1">
                  +966 50 123 4567
                </a>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Floating Button */}
      <button
        onClick={isExpanded ? handleWhatsAppClick : toggleExpanded}
        className="bg-green-500 hover:bg-green-600 text-white rounded-full w-14 h-14 flex items-center justify-center shadow-2xl transition-all duration-300 hover:scale-110 relative group"
        data-testid="whatsapp-float-button"
      >
        <MessageCircle size={24} />
        
        {/* Pulse Animation */}
        <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-20"></div>
        
        {/* Notification Badge */}
        <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold animate-pulse">
          1
        </div>

        {/* Tooltip */}
        <div className="absolute bottom-full right-0 mb-2 bg-gray-900 text-white text-xs rounded-lg py-2 px-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
          تواصل معنا على واتساب
          <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
        </div>
      </button>
    </div>
  );
};

export default WhatsAppFloat;