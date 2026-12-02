import React, { useState } from 'react';
import { Hotel } from '../types/travel';
import {
  Building,
  Star,
  MapPin,
  ExternalLink,
  Filter,
} from 'lucide-react';
import { formatCurrency } from '../utils/travelCalculator';

interface AccommodationsSectionProps {
  hotels: Hotel[];
  selectedCurrency: string;
  currencyRate: number;
}

export const AccommodationsSection: React.FC<AccommodationsSectionProps> = ({
  hotels,
  selectedCurrency,
  currencyRate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const categories = ['All', 'Luxury', 'Resort', 'Boutique', 'Budget', 'Hostel'];

  const filteredHotels = hotels.filter((h) => {
    if (selectedCategory === 'All') return true;
    return h.category.toLowerCase() === selectedCategory.toLowerCase();
  });

  const toggleCompare = (id: string) => {
    if (compareIds.includes(id)) {
      setCompareIds(compareIds.filter((item) => item !== id));
    } else {
      if (compareIds.length < 4) {
        setCompareIds([...compareIds, id]);
      }
    }
  };

  const comparedHotels = hotels.filter((h) => compareIds.includes(h.id));

  return (
    <section className="py-16 bg-[#FFFFFF] border-b border-[#E8E0D2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-4 border-b border-[#E8E0D2] gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-[#C4A46A] mb-1">
              <Building className="w-3.5 h-3.5" />
              <span>Nearby Stays & Verified Accommodation</span>
            </div>
            <h2 className="text-3xl font-serif font-bold text-[#183C32] tracking-tight">
              Curated Hotels, Chalets & Eco-Lodges
            </h2>
            <p className="text-sm text-[#262824]/75 mt-1 font-light">
              Verified locations, transparent nightly rates, verified guest reviews, and direct reservation links.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center space-x-1.5 overflow-x-auto scrollbar-none py-1">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setSelectedCategory(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  selectedCategory === c
                    ? 'bg-[#183C32] text-[#F7F5EF] font-bold shadow-sm'
                    : 'bg-[#F7F5EF] text-[#262824] hover:text-[#183C32] border border-[#E8E0D2]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Comparison Drawer if hotels selected */}
        {comparedHotels.length > 0 && (
          <div className="mb-8 p-5 bg-[#F7F5EF] rounded-2xl border border-[#C4A46A] shadow-md">
            <div className="flex items-center justify-between mb-3">
              <span className="font-serif font-bold text-[#183C32] text-xs uppercase tracking-wider flex items-center space-x-1.5">
                <Filter className="w-3.5 h-3.5 text-[#C4A46A]" />
                <span>Side-by-Side Accommodation Comparison ({comparedHotels.length} / 4)</span>
              </span>
              <button
                onClick={() => setCompareIds([])}
                className="text-[11px] text-[#262824]/70 hover:text-[#183C32] underline"
              >
                Clear comparison
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {comparedHotels.map((ch) => (
                <div key={ch.id} className="p-3 bg-white rounded-xl border border-[#E8E0D2] text-xs">
                  <h4 className="font-serif font-bold text-[#183C32] truncate">{ch.name}</h4>
                  <span className="text-[#C4A46A] font-bold block mt-0.5">
                    {formatCurrency(ch.pricePerNightUSD, selectedCurrency, { USD: 1.0, [selectedCurrency]: currencyRate })} / night
                  </span>
                  <div className="text-[11px] text-[#262824]/70 mt-1">
                    Rating: {ch.rating} ★ ({ch.reviewsCount} reviews)
                  </div>
                  <div className="text-[10px] text-[#262824]/60 mt-0.5 truncate">
                    {ch.distanceFromAttractionKm} km to landmark
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Hotel Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHotels.map((hotel) => (
            <div
              key={hotel.id}
              className="bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#E8E0D2] hover:border-[#C4A46A] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 w-full overflow-hidden bg-[#262824]">
                  <img
                    src={hotel.image}
                    alt={hotel.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#183C32]/80 via-transparent to-transparent"></div>

                  <span className="absolute top-3 left-3 bg-[#183C32]/85 backdrop-blur-sm text-[#F7F5EF] text-[10px] uppercase font-semibold px-2 py-0.5 rounded border border-[#E8E0D2]/20">
                    {hotel.category} · {hotel.stars}★
                  </span>

                  <button
                    onClick={() => toggleCompare(hotel.id)}
                    className={`absolute top-3 right-3 text-[10px] font-semibold px-2.5 py-1 rounded backdrop-blur-sm border transition ${
                      compareIds.includes(hotel.id)
                        ? 'bg-[#C4A46A] text-[#183C32] border-[#C4A46A]'
                        : 'bg-[#183C32]/80 text-[#F7F5EF] border-[#E8E0D2]/30 hover:bg-[#183C32]'
                    }`}
                  >
                    {compareIds.includes(hotel.id) ? 'Comparing' : '+ Compare'}
                  </button>
                </div>

                <div className="p-5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif font-bold text-[#183C32] text-base leading-tight">
                      {hotel.name}
                    </h3>
                    <div className="flex items-center space-x-1 font-bold text-[#183C32] shrink-0 text-xs">
                      <Star className="w-3.5 h-3.5 fill-[#C4A46A] text-[#C4A46A]" />
                      <span>{hotel.rating}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1 text-xs text-[#262824]/70">
                    <MapPin className="w-3.5 h-3.5 text-[#C4A46A] shrink-0" />
                    <span className="truncate">
                      {hotel.distanceFromAttractionKm} km from {hotel.destinationName}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {hotel.amenities.slice(0, 3).map((amenity, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-medium bg-[#F7F5EF] text-[#262824] px-2 py-0.5 rounded border border-[#E8E0D2]"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0 border-t border-[#E8E0D2] mt-4 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-[#262824]/60 uppercase block">Nightly Rate</span>
                  <span className="text-base font-serif font-bold text-[#183C32]">
                    {formatCurrency(hotel.pricePerNightUSD, selectedCurrency, { USD: 1.0, [selectedCurrency]: currencyRate })}
                  </span>
                  <span className="text-[10px] text-[#262824]/60"> / night</span>
                </div>

                <a
                  href={hotel.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1 px-3.5 py-2 rounded-lg bg-[#183C32] hover:bg-[#225244] text-[#F7F5EF] text-xs font-semibold transition"
                >
                  <span>Reserve</span>
                  <ExternalLink className="w-3 h-3 text-[#C4A46A]" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
