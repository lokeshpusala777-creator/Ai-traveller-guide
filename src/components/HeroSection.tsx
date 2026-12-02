import React, { useState } from 'react';
import {
  Compass,
  MapPin,
  Calendar,
  Users,
  Shuffle,
  ShieldCheck,
  Search,
  DollarSign,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Country, Destination } from '../types/travel';

interface HeroSectionProps {
  countries: Country[];
  destinations: Destination[];
  onLaunchJourneyCalculator: (origin: string, destinationId: string) => void;
  onSelectCategory: (category: string) => void;
  selectedCategory: string;
  onSurpriseMe: () => void;
  onOpenWanderAI: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  destinations,
  onLaunchJourneyCalculator,
  onSelectCategory,
  selectedCategory,
  onSurpriseMe,
  onOpenWanderAI,
}) => {
  const [originCity, setOriginCity] = useState('New Delhi, India');
  const [selectedDestinationId, setSelectedDestinationId] = useState(
    destinations[0]?.id || 'taj-mahal-india'
  );
  const [travelDates, setTravelDates] = useState('Oct 15 – Oct 22');
  const [numTravellers, setNumTravellers] = useState('2');
  const [budgetTier, setBudgetTier] = useState<'standard' | 'budget' | 'luxury'>('standard');

  const categories = [
    'All',
    'Mountains and hill stations',
    'Beaches and coastlines',
    'Historical monuments',
    'Temples and spiritual destinations',
    'Ancient ruins',
    'Waterfalls',
    'Lakes',
    'Islands',
    'Modern architectural landmarks',
    'National parks',
    'Romantic destinations',
    'Budget travel',
  ];

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    onLaunchJourneyCalculator(originCity, selectedDestinationId);
  };

  return (
    <div className="relative overflow-hidden bg-[#183C32] text-[#F7F5EF] pt-8 pb-16 lg:pb-24 border-b border-[#C4A46A]/20">
      {/* Background Hero Banner with Elegant Dark Vignette */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=2000&q=85"
          alt="WanderGuide Cinematic Landscape"
          className="w-full h-full object-cover object-center opacity-30 filter brightness-90 scale-105 transform"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#183C32]/90 via-[#183C32]/75 to-[#183C32]"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Kicker (Zero-Pill Discipline: unboxed text with · separators) */}
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs tracking-widest uppercase font-sans font-medium text-[#C4A46A] mb-4">
          <span>Global Luxury Travel Platform</span>
          <span className="text-[#E8E0D2]/50">·</span>
          <span>30 Verified World Nations</span>
          <span className="text-[#E8E0D2]/50">·</span>
          <button
            onClick={onSurpriseMe}
            className="text-[#F7F5EF] hover:text-[#C4A46A] inline-flex items-center space-x-1 cursor-pointer transition font-semibold"
          >
            <Shuffle className="w-3.5 h-3.5 text-[#C4A46A]" />
            <span className="underline underline-offset-4">Surprise Me</span>
          </button>
        </div>

        {/* Headings */}
        <div className="text-center max-w-4xl mx-auto mb-10">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-[#F7F5EF] tracking-tight leading-tight">
            THE WORLD, BEAUTIFULLY DISCOVERED.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#E8E0D2]/90 font-light max-w-2xl mx-auto leading-relaxed">
            Discover extraordinary places, plan unforgettable journeys and explore the world with confidence.
          </p>
        </div>

        {/* Global Search & Journey Engine Bar */}
        <div className="max-w-5xl mx-auto bg-[#FFFFFF] rounded-2xl p-4 sm:p-6 border border-[#E8E0D2] shadow-2xl text-[#262824]">
          <form onSubmit={handleCalculate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5 items-end">
            {/* 1. Starting Location */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-[#183C32] uppercase tracking-wider flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-[#C4A46A]" />
                <span>Starting From</span>
              </label>
              <input
                type="text"
                value={originCity}
                onChange={(e) => setOriginCity(e.target.value)}
                placeholder="e.g. London, New York"
                className="w-full px-3 py-2 bg-[#F7F5EF] text-xs font-medium text-[#262824] rounded-lg border border-[#E8E0D2] focus:outline-none focus:border-[#C4A46A] transition"
                required
              />
            </div>

            {/* 2. Destination Attraction */}
            <div className="space-y-1.5 lg:col-span-2">
              <label className="text-[11px] font-bold text-[#183C32] uppercase tracking-wider flex items-center space-x-1">
                <Compass className="w-3.5 h-3.5 text-[#C4A46A]" />
                <span>Destination Attraction</span>
              </label>
              <select
                value={selectedDestinationId}
                onChange={(e) => setSelectedDestinationId(e.target.value)}
                className="w-full px-3 py-2 bg-[#F7F5EF] text-xs font-medium text-[#262824] rounded-lg border border-[#E8E0D2] focus:outline-none focus:border-[#C4A46A] transition cursor-pointer"
              >
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.countryName})
                  </option>
                ))}
              </select>
            </div>

            {/* 3. Travel Dates */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-[#183C32] uppercase tracking-wider flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5 text-[#C4A46A]" />
                <span>Travel Dates</span>
              </label>
              <input
                type="text"
                value={travelDates}
                onChange={(e) => setTravelDates(e.target.value)}
                placeholder="Dates range"
                className="w-full px-3 py-2 bg-[#F7F5EF] text-xs font-medium text-[#262824] rounded-lg border border-[#E8E0D2] focus:outline-none focus:border-[#C4A46A]"
              />
            </div>

            {/* 4. Travellers & Budget */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-[#183C32] uppercase tracking-wider flex items-center space-x-1">
                  <Users className="w-3.5 h-3.5 text-[#C4A46A]" />
                  <span>Guests</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={numTravellers}
                  onChange={(e) => setNumTravellers(e.target.value)}
                  className="w-full px-2.5 py-2 bg-[#F7F5EF] text-xs font-medium text-[#262824] rounded-lg border border-[#E8E0D2] focus:outline-none focus:border-[#C4A46A]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-[#183C32] uppercase tracking-wider flex items-center space-x-1">
                  <DollarSign className="w-3.5 h-3.5 text-[#C4A46A]" />
                  <span>Tier</span>
                </label>
                <select
                  value={budgetTier}
                  onChange={(e) => setBudgetTier(e.target.value as any)}
                  className="w-full px-2 py-2 bg-[#F7F5EF] text-xs font-medium text-[#262824] rounded-lg border border-[#E8E0D2] focus:outline-none focus:border-[#C4A46A] cursor-pointer"
                >
                  <option value="budget">Value</option>
                  <option value="standard">Standard</option>
                  <option value="luxury">Luxury</option>
                </select>
              </div>
            </div>

            {/* 5. Explore / Calculate Button */}
            <div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#183C32] hover:bg-[#225244] text-[#F7F5EF] font-serif font-bold text-xs rounded-lg transition-colors shadow-sm flex items-center justify-center space-x-1.5"
              >
                <span>Explore</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C4A46A]" />
              </button>
            </div>
          </form>

          {/* Quick AI Assist Bar */}
          <div className="mt-3.5 pt-3.5 border-t border-[#E8E0D2] flex flex-wrap items-center justify-between text-xs text-[#262824]/70 gap-2">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
              <span>Multimodal comparison: Flight, Rail, Coach, Road Trip & Bike</span>
            </div>
            <button
              onClick={onOpenWanderAI}
              className="text-[#183C32] hover:text-[#C4A46A] font-semibold inline-flex items-center space-x-1 transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C4A46A]" />
              <span>Ask Wander AI for an instant custom itinerary</span>
            </button>
          </div>
        </div>

        {/* Category Horizontal Filter Strip */}
        <div className="mt-8 flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => {
            const isSelected =
              (cat === 'All' && selectedCategory === 'all') ||
              cat.toLowerCase() === selectedCategory.toLowerCase();

            return (
              <button
                key={cat}
                onClick={() => onSelectCategory(cat === 'All' ? 'all' : cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-[#C4A46A] text-[#183C32] font-bold shadow-sm'
                    : 'bg-[#225244]/80 text-[#E8E0D2] hover:text-[#F7F5EF] hover:bg-[#225244] border border-[#C4A46A]/20'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
