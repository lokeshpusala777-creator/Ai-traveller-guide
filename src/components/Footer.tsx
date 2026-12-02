import React from 'react';
import { Compass, ShieldCheck, Heart, Globe, ArrowUp } from 'lucide-react';

interface FooterProps {
  onOpenSOS: () => void;
  onOpenVisaAssistant: () => void;
  onOpenTripPlanner: () => void;
  onOpenWanderAI: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenSOS,
  onOpenVisaAssistant,
  onOpenTripPlanner,
  onOpenWanderAI,
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#183C32] text-[#E8E0D2] text-xs pt-16 pb-12 border-t border-[#C4A46A]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 pb-12 border-b border-[#C4A46A]/20">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-[#C4A46A]/20 border border-[#C4A46A]/40 text-[#C4A46A] flex items-center justify-center font-bold">
                <Compass className="w-5 h-5 text-[#C4A46A]" />
              </div>
              <span className="text-xl font-bold text-[#F7F5EF] font-serif tracking-tight">
                Wander<span className="text-[#C4A46A] italic font-normal">Guide</span>
              </span>
            </div>
            <p className="text-[#F7F5EF] font-serif italic text-sm">
              The World, Beautifully Discovered.
            </p>
            <p className="text-[#E8E0D2]/80 text-xs leading-relaxed max-w-sm font-light">
              WanderGuide is the world-class global travel discovery, planning, and management platform. Providing verified destinations across 30 nations, multimodal journey calculations from your home, transparent cost breakdowns, and intelligent AI travel planning.
            </p>
            <div className="flex items-center space-x-2 text-[11px] text-[#C4A46A] pt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Verified Global Tourism Intelligence Archive</span>
            </div>
          </div>

          {/* Core Tools */}
          <div>
            <h4 className="font-serif font-bold text-[#F7F5EF] text-xs uppercase tracking-wider mb-3">
              Intelligent Tools
            </h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={onOpenWanderAI}
                  className="hover:text-[#C4A46A] transition cursor-pointer"
                >
                  Wander AI Travel Assistant
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenTripPlanner}
                  className="hover:text-[#C4A46A] transition cursor-pointer"
                >
                  Multi-Day Itinerary Builder
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenVisaAssistant}
                  className="hover:text-[#C4A46A] transition cursor-pointer"
                >
                  International Visa Checker
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenSOS}
                  className="hover:text-rose-400 transition cursor-pointer"
                >
                  Emergency SOS Hotlines
                </button>
              </li>
            </ul>
          </div>

          {/* Destinations */}
          <div>
            <h4 className="font-serif font-bold text-[#F7F5EF] text-xs uppercase tracking-wider mb-3">
              Explore 30 Nations
            </h4>
            <ul className="space-y-2 text-[#E8E0D2]/80">
              <li>India, Japan & Switzerland</li>
              <li>Italy, France & Spain</li>
              <li>USA, UK & Canada</li>
              <li>Australia & New Zealand</li>
              <li>Thailand, Indonesia & Maldives</li>
            </ul>
          </div>

          {/* Trust & Transparency */}
          <div>
            <h4 className="font-serif font-bold text-[#F7F5EF] text-xs uppercase tracking-wider mb-3">
              Trust & Transparency
            </h4>
            <ul className="space-y-2 text-[#E8E0D2]/80">
              <li>Verified GPS coordinates</li>
              <li>Multi-currency live exchange rates</li>
              <li>Transparent booking commissions</li>
              <li>Real-time weather via Open-Meteo</li>
              <li>Accredited tourist guides only</li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Back to Top */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[#E8E0D2]/60 gap-4 text-[11px]">
          <div>
            © 2026 WanderGuide Global Luxury Edition. All rights reserved.
          </div>
          <div className="flex items-center space-x-4">
            <span className="hover:text-[#F7F5EF] cursor-pointer">Privacy Policy</span>
            <span>•</span>
            <span className="hover:text-[#F7F5EF] cursor-pointer">Terms of Service</span>
            <span>•</span>
            <span className="hover:text-[#F7F5EF] cursor-pointer">Cookie Preferences</span>
            <span>•</span>
            <button
              onClick={scrollToTop}
              className="inline-flex items-center space-x-1 text-[#C4A46A] hover:text-[#F7F5EF] font-semibold transition"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
