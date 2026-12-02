import React from 'react';
import { Destination } from '../types/travel';
import { MapPin, Star, Bookmark, Navigation, ArrowRight, ShieldCheck } from 'lucide-react';
import { formatCurrency } from '../utils/travelCalculator';

interface DestinationCardProps {
  destination: Destination;
  onSelect: (dest: Destination) => void;
  onCalculateJourney: (dest: Destination) => void;
  isSaved: boolean;
  onToggleSave: (destId: string) => void;
  selectedCurrency?: string;
  currencyRate?: number;
}

export const DestinationCard: React.FC<DestinationCardProps> = ({
  destination,
  onSelect,
  onCalculateJourney,
  isSaved,
  onToggleSave,
  selectedCurrency = 'USD',
  currencyRate = 1.0,
}) => {
  return (
    <div
      onClick={() => onSelect(destination)}
      className="group relative bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#E8E0D2] hover:border-[#C4A46A] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer"
    >
      {/* Hero Image & Overlays */}
      <div className="relative h-60 w-full overflow-hidden bg-[#262824]">
        <img
          src={destination.heroImage}
          alt={destination.name}
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80';
          }}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#183C32] via-[#183C32]/25 to-transparent"></div>

        {/* Verification Status & Category Kicker */}
        <div className="absolute top-3 left-3 flex items-center space-x-1.5 text-[11px] font-semibold tracking-wider uppercase text-[#F7F5EF] bg-[#183C32]/80 backdrop-blur-sm px-2.5 py-1 rounded border border-[#E8E0D2]/20">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>{destination.verificationStatus}</span>
          <span className="text-[#C4A46A]">·</span>
          <span>{destination.category}</span>
        </div>

        {/* Save Bookmark Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(destination.id);
          }}
          aria-label={isSaved ? 'Remove from saved' : 'Save destination'}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md border transition cursor-pointer ${
            isSaved
              ? 'bg-[#C4A46A] text-[#183C32] border-[#C4A46A] shadow-md'
              : 'bg-[#183C32]/80 text-[#F7F5EF] hover:text-[#C4A46A] border-[#E8E0D2]/30 hover:bg-[#183C32]'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
        </button>

        {/* Location & Title Overlay */}
        <div className="absolute bottom-3 left-3 right-3">
          <div className="flex items-center space-x-1 text-xs font-medium text-[#C4A46A] mb-0.5">
            <MapPin className="w-3.5 h-3.5 text-[#C4A46A]" />
            <span>
              {destination.city}, {destination.countryName}
            </span>
          </div>
          <h3 className="text-xl font-bold text-[#F7F5EF] font-serif leading-tight truncate">
            {destination.name}
          </h3>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <p className="text-xs text-[#262824]/80 line-clamp-2 leading-relaxed font-light">
          {destination.shortIntro}
        </p>

        {/* Info Grid (Rating, Fee, Duration) */}
        <div className="grid grid-cols-3 gap-2 py-2 border-y border-[#E8E0D2] text-[11px]">
          <div>
            <span className="text-[#262824]/60 block text-[10px] uppercase">Rating</span>
            <div className="flex items-center space-x-1 font-bold text-[#183C32]">
              <Star className="w-3 h-3 fill-[#C4A46A] text-[#C4A46A]" />
              <span>{destination.rating}</span>
            </div>
          </div>
          <div>
            <span className="text-[#262824]/60 block text-[10px] uppercase">Entry Fee</span>
            <span className="font-bold text-[#183C32] truncate block">
              {destination.entryFeeUSD === 0
                ? 'Free'
                : formatCurrency(destination.entryFeeUSD, selectedCurrency, { USD: 1.0, [selectedCurrency]: currencyRate })}
            </span>
          </div>
          <div>
            <span className="text-[#262824]/60 block text-[10px] uppercase">Duration</span>
            <span className="font-semibold text-[#183C32]">
              ~{destination.visitDurationHours} hrs
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect(destination);
            }}
            className="py-2 px-3 rounded-lg bg-[#F7F5EF] hover:bg-[#E8E0D2] text-[#183C32] text-xs font-semibold transition border border-[#E8E0D2] flex items-center justify-center space-x-1"
          >
            <span>Full Guide</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#C4A46A]" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onCalculateJourney(destination);
            }}
            className="py-2 px-3 rounded-lg bg-[#183C32] hover:bg-[#225244] text-[#F7F5EF] text-xs font-semibold transition flex items-center justify-center space-x-1 shadow-sm"
          >
            <Navigation className="w-3.5 h-3.5 text-[#C4A46A]" />
            <span>From Home</span>
          </button>
        </div>
      </div>
    </div>
  );
};
