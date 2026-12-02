import React, { useState } from 'react';
import {
  Compass,
  Search,
  Sparkles,
  Bookmark,
  MapPin,
  Calendar,
  ShieldAlert,
  Settings,
  Menu,
  X,
  FileCheck2,
} from 'lucide-react';
import { Country } from '../types/travel';

interface NavbarProps {
  countries: Country[];
  selectedCurrency: string;
  onCurrencyChange: (currency: string) => void;
  savedCount: number;
  onOpenWanderAI: () => void;
  onOpenTripPlanner: () => void;
  onOpenMap: () => void;
  onOpenSOS: () => void;
  onOpenVisaAssistant: () => void;
  onOpenPackingChecklist: () => void;
  onOpenUserDashboard: () => void;
  onOpenAdmin: () => void;
  onSearchChange: (query: string) => void;
  searchQuery: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  selectedCurrency,
  onCurrencyChange,
  savedCount,
  onOpenWanderAI,
  onOpenTripPlanner,
  onOpenMap,
  onOpenSOS,
  onOpenVisaAssistant,
  onOpenPackingChecklist,
  onOpenUserDashboard,
  onOpenAdmin,
  onSearchChange,
  searchQuery,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const currencies = [
    { code: 'USD', symbol: '$' },
    { code: 'EUR', symbol: '€' },
    { code: 'GBP', symbol: '£' },
    { code: 'INR', symbol: '₹' },
    { code: 'JPY', symbol: '¥' },
    { code: 'CHF', symbol: 'CHF' },
    { code: 'AUD', symbol: 'A$' },
    { code: 'CAD', symbol: 'C$' },
    { code: 'SGD', symbol: 'S$' },
    { code: 'AED', symbol: 'AED' },
    { code: 'THB', symbol: '฿' },
    { code: 'MYR', symbol: 'RM' },
    { code: 'KRW', symbol: '₩' },
    { code: 'NZD', symbol: 'NZ$' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#183C32] text-[#F7F5EF] border-b border-[#C4A46A]/20 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-8">
          {/* Zone 1: Brand Wordmark (Single text element wordmark, luxury serif) */}
          <div
            className="flex items-center space-x-3 cursor-pointer shrink-0"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <div className="w-10 h-10 rounded-lg bg-[#C4A46A]/20 border border-[#C4A46A]/40 flex items-center justify-center shadow-sm">
              <Compass className="w-5 h-5 text-[#C4A46A]" />
            </div>
            <div>
              <span className="font-serif text-2xl font-bold tracking-tight text-[#F7F5EF] leading-none block">
                Wander<span className="text-[#C4A46A] italic font-normal">Guide</span>
              </span>
              <span className="text-[10px] text-[#E8E0D2]/70 font-sans tracking-widest uppercase block mt-0.5">
                Luxury Global Companion
              </span>
            </div>
          </div>

          {/* Zone 2: Concise Single-line Navigation Links */}
          <nav className="hidden xl:flex items-center space-x-1 flex-1 justify-center">
            <a
              href="#destinations"
              className="px-3.5 py-2 text-xs font-semibold text-[#E8E0D2] hover:text-[#F7F5EF] hover:bg-[#225244] rounded-lg transition whitespace-nowrap"
            >
              Destinations
            </a>
            <a
              href="#countries"
              className="px-3.5 py-2 text-xs font-semibold text-[#E8E0D2] hover:text-[#F7F5EF] hover:bg-[#225244] rounded-lg transition whitespace-nowrap"
            >
              30 Countries
            </a>
            <button
              onClick={onOpenMap}
              className="px-3.5 py-2 text-xs font-semibold text-[#E8E0D2] hover:text-[#F7F5EF] hover:bg-[#225244] rounded-lg transition flex items-center space-x-1.5 whitespace-nowrap"
            >
              <MapPin className="w-3.5 h-3.5 text-[#C4A46A]" />
              <span>World Map</span>
            </button>
            <button
              onClick={onOpenTripPlanner}
              className="px-3.5 py-2 text-xs font-semibold text-[#E8E0D2] hover:text-[#F7F5EF] hover:bg-[#225244] rounded-lg transition flex items-center space-x-1.5 whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5 text-[#C4A46A]" />
              <span>Trip Planner</span>
            </button>
            <button
              onClick={onOpenWanderAI}
              className="px-3.5 py-2 text-xs font-semibold text-[#C4A46A] hover:text-[#F7F5EF] hover:bg-[#225244] rounded-lg transition flex items-center space-x-1.5 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C4A46A]" />
              <span>Wander AI</span>
            </button>
          </nav>

          {/* Search Bar on Medium-Large */}
          <div className="hidden md:flex xl:hidden flex-1 max-w-xs mx-2">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#E8E0D2]/60" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search nations, stays, dining..."
                className="w-full pl-8 pr-3 py-1.5 bg-[#225244]/60 text-xs text-[#F7F5EF] placeholder-[#E8E0D2]/50 rounded-lg border border-[#C4A46A]/20 focus:outline-none focus:border-[#C4A46A] transition"
              />
            </div>
          </div>

          {/* Zone 3: Utility Group with Currency Selector & Single Primary CTA */}
          <div className="hidden lg:flex items-center space-x-2.5 shrink-0">
            {/* Global Currency Selector */}
            <div className="relative">
              <select
                aria-label="Select currency"
                value={selectedCurrency}
                onChange={(e) => onCurrencyChange(e.target.value)}
                className="bg-[#225244] text-xs font-semibold text-[#C4A46A] pl-2.5 pr-6 py-2 rounded-lg border border-[#C4A46A]/30 focus:outline-none focus:border-[#C4A46A] cursor-pointer appearance-none"
              >
                {currencies.map((c) => (
                  <option key={c.code} value={c.code} className="bg-[#183C32] text-[#F7F5EF]">
                    {c.symbol} {c.code}
                  </option>
                ))}
              </select>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-[#C4A46A] text-[10px]">
                ▼
              </div>
            </div>

            {/* Saved Bookmarks */}
            <button
              onClick={onOpenUserDashboard}
              className="relative p-2 text-[#E8E0D2] hover:text-[#F7F5EF] bg-[#225244]/80 hover:bg-[#225244] border border-[#C4A46A]/20 rounded-lg transition"
              title="Saved Items & Trips"
              aria-label={`Saved items: ${savedCount}`}
            >
              <Bookmark className="w-4 h-4 text-[#C4A46A]" />
              {savedCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 text-[10px] font-bold bg-[#C4A46A] text-[#183C32] rounded-full flex items-center justify-center">
                  {savedCount}
                </span>
              )}
            </button>

            {/* Emergency SOS */}
            <button
              onClick={onOpenSOS}
              className="p-2 text-rose-300 hover:text-white bg-rose-950/40 hover:bg-rose-900/50 border border-rose-800/40 rounded-lg transition"
              title="Emergency SOS Contacts"
              aria-label="Emergency SOS Contacts"
            >
              <ShieldAlert className="w-4 h-4" />
            </button>

            {/* Admin Management */}
            <button
              onClick={onOpenAdmin}
              className="p-2 text-[#E8E0D2] hover:text-[#F7F5EF] bg-[#225244]/80 hover:bg-[#225244] border border-[#C4A46A]/20 rounded-lg transition"
              title="Admin Dashboard"
              aria-label="Admin Dashboard"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* Single Primary Action */}
            <button
              onClick={onOpenTripPlanner}
              className="px-4 py-2 bg-[#C4A46A] hover:bg-[#b09057] text-[#183C32] font-serif font-bold text-xs rounded-lg transition shadow-sm"
            >
              Plan Journey
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex xl:hidden items-center space-x-2">
            <select
              aria-label="Select currency mobile"
              value={selectedCurrency}
              onChange={(e) => onCurrencyChange(e.target.value)}
              className="bg-[#225244] text-[11px] font-semibold text-[#C4A46A] px-2 py-1.5 rounded border border-[#C4A46A]/30"
            >
              {currencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} {c.code}
                </option>
              ))}
            </select>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-[#E8E0D2] hover:text-[#F7F5EF]"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="xl:hidden py-4 border-t border-[#C4A46A]/20 space-y-2 bg-[#183C32]">
            <a
              href="#destinations"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-xs font-semibold text-[#E8E0D2] hover:bg-[#225244]"
            >
              Destinations Catalog
            </a>
            <a
              href="#countries"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-xs font-semibold text-[#E8E0D2] hover:bg-[#225244]"
            >
              30 Global Nations
            </a>
            <button
              onClick={() => {
                onOpenMap();
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-md text-xs font-semibold text-[#E8E0D2] hover:bg-[#225244] flex items-center space-x-2"
            >
              <MapPin className="w-4 h-4 text-[#C4A46A]" />
              <span>Interactive World Map</span>
            </button>
            <button
              onClick={() => {
                onOpenTripPlanner();
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-md text-xs font-semibold text-[#E8E0D2] hover:bg-[#225244] flex items-center space-x-2"
            >
              <Calendar className="w-4 h-4 text-[#C4A46A]" />
              <span>Smart Trip Planner</span>
            </button>
            <button
              onClick={() => {
                onOpenWanderAI();
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-md text-xs font-semibold text-[#C4A46A] hover:bg-[#225244] flex items-center space-x-2"
            >
              <Sparkles className="w-4 h-4 text-[#C4A46A]" />
              <span>Wander AI Assistant</span>
            </button>
            <button
              onClick={() => {
                onOpenVisaAssistant();
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-md text-xs font-semibold text-[#E8E0D2] hover:bg-[#225244] flex items-center space-x-2"
            >
              <FileCheck2 className="w-4 h-4 text-[#C4A46A]" />
              <span>Visa Requirements Checker</span>
            </button>
            <button
              onClick={() => {
                onOpenUserDashboard();
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-md text-xs font-semibold text-[#E8E0D2] hover:bg-[#225244] flex items-center space-x-2"
            >
              <Bookmark className="w-4 h-4 text-[#C4A46A]" />
              <span>My Saved Items ({savedCount})</span>
            </button>
            <button
              onClick={() => {
                onOpenSOS();
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-md text-xs font-semibold text-rose-300 hover:bg-rose-950/40 flex items-center space-x-2"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Emergency SOS Directory</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
