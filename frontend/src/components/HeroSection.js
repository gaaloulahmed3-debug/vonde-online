import React from 'react';
import { Button } from './ui/button';
import { ArrowLeft, Sparkles } from 'lucide-react';

const HeroSection = () => {
  return (
    <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#FAF9F7] via-[#F5F3F0] to-[#D4C4B0]">
      {/* Background decorative elements */}
      <div className="absolute top-20 left-10 w-32 h-32 rounded-full bg-[#C4B5A0]/20 blur-2xl"></div>
      <div className="absolute bottom-20 right-10 w-48 h-48 rounded-full bg-[#6B4E37]/10 blur-3xl"></div>
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-[#D4C4B0]/10 blur-3xl"></div>

      <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center px-6 py-2 bg-white/80 backdrop-blur-sm rounded-full border border-[#C4B5A0]/30 mb-8">
            <Sparkles className="h-4 w-4 text-[#C4B5A0] ml-2" />
            <span className="text-sm font-medium text-[#6B4E37] tracking-wide">
              مجموعة جديدة 2024
            </span>
          </div>

          {/* Main heading */}
          <h1 className="text-5xl md:text-7xl font-light text-[#2C2C2C] mb-6 leading-tight" style={{ fontFamily: 'serif' }}>
            hamza <span className="text-[#C4B5A0]">tiktok</span>
          </h1>
          
          {/* Subheading */}
          <h2 className="text-2xl md:text-3xl font-light text-[#6B4E37] mb-8 leading-relaxed">
            أناقة عصرية تلائم شخصيتك
          </h2>

          {/* Description */}
          <p className="text-lg text-[#8B7D6B] max-w-2xl mx-auto mb-12 leading-relaxed">
            اكتشف مجموعتنا الحصرية من الملابس العصرية المصممة خصيصاً لإبراز أناقتك الطبيعية. 
            جودة عالية، تصاميم مميزة، وأسعار منافسة.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Button 
              size="lg"
              className="bg-[#C4B5A0] hover:bg-[#B8A889] text-white px-8 py-4 text-lg font-medium tracking-wide rounded-md transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
            >
              تسوق الآن
              <ArrowLeft className="mr-3 h-5 w-5" />
            </Button>
            
            <Button 
              variant="outline"
              size="lg"
              className="border-2 border-[#C4B5A0] text-[#C4B5A0] hover:bg-[#C4B5A0] hover:text-white px-8 py-4 text-lg font-medium tracking-wide rounded-md transition-all duration-300"
            >
              تصفح المجموعات
            </Button>
          </div>

          {/* Social proof */}
          <div className="mt-16 flex items-center justify-center gap-8 text-sm text-[#8B7D6B]">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-[#C4B5A0] rounded-full"></div>
              <span>توصيل مجاني</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-[#C4B5A0] rounded-full"></div>
              <span>إرجاع مجاني</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-[#C4B5A0] rounded-full"></div>
              <span>ضمان الجودة</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
        <div className="w-6 h-10 border-2 border-[#C4B5A0] rounded-full flex justify-center">
          <div className="w-1 h-3 bg-[#C4B5A0] rounded-full mt-2 animate-bounce"></div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;