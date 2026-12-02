import React from 'react';
import { Country } from '../types/travel';
import { ArrowRight, MapPin, Globe, Shield, Calendar } from 'lucide-react';

interface CountryGridProps {
  countries: Country[];
  onSelectCountry: (country: Country) => void;
  selectedCategory: string;
}

export const CountryGrid: React.FC<CountryGridProps> = ({
  countries,
  onSelectCountry,
  selectedCategory,
}) => {
  const [activeRegionTab, setActiveRegionTab] = React.useState<string>('All');

  const regionTabs = ['All', 'Europe', 'Asia', 'Americas', 'Middle East & Africa', 'Oceania'];

  // Filter countries by category and regional tab
  const filteredCountries = countries.filter((c) => {
    // 1. Regional Tab
    if (activeRegionTab !== 'All') {
      const reg = c.region.toLowerCase();
      if (activeRegionTab === 'Europe' && !reg.includes('europe')) return false;
      if (activeRegionTab === 'Asia' && !reg.includes('asia')) return false;
      if (activeRegionTab === 'Americas' && !reg.includes('america')) return false;
      if (
        activeRegionTab === 'Middle East & Africa' &&
        !reg.includes('middle east') &&
        !reg.includes('africa')
      )
        return false;
      if (activeRegionTab === 'Oceania' && !reg.includes('oceania')) return false;
    }

    // 2. Global Category Filter if passed
    if (selectedCategory !== 'all') {
      const matches =
        c.categories.some((cat) =>
          cat.toLowerCase().includes(selectedCategory.toLowerCase())
        ) || c.region.toLowerCase().includes(selectedCategory.toLowerCase());
      if (!matches) return false;
    }

    return true;
  });

  return (
    <section id="countries" className="py-16 bg-[#F7F5EF] border-b border-[#E8E0D2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-4 border-b border-[#E8E0D2] gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-[#C4A46A] mb-1">
              <Globe className="w-3.5 h-3.5" />
              <span>Global Destination Database</span>
            </div>
            <h2 className="text-3xl font-serif font-bold text-[#183C32] tracking-tight">
              Explore 30 Iconic Nations
            </h2>
            <p className="text-sm text-[#262824]/75 mt-1 font-light">
              Select any nation to view verified visa guidelines, emergency contacts, electrical standards, and destination catalog.
            </p>
          </div>

          {/* Regional Tabs */}
          <div className="flex items-center space-x-1.5 overflow-x-auto scrollbar-none py-1">
            {regionTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveRegionTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  activeRegionTab === tab
                    ? 'bg-[#183C32] text-[#F7F5EF] font-bold shadow-sm'
                    : 'bg-white text-[#262824] hover:text-[#183C32] border border-[#E8E0D2] hover:bg-[#F7F5EF]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* 30 Countries Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredCountries.map((country) => (
            <div
              key={country.id}
              onClick={() => onSelectCountry(country)}
              className="group relative bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#E8E0D2] hover:border-[#C4A46A] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer transform hover:-translate-y-1"
            >
              {/* Country Hero Image */}
              <div className="relative h-48 w-full overflow-hidden bg-[#262824]">
                <img
                  src={country.heroImage}
                  alt={country.name}
                  loading="lazy"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80';
                  }}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#183C32] via-[#183C32]/30 to-transparent"></div>

                {/* Country Flag & Region */}
                <div className="absolute top-3 left-3 flex items-center space-x-1.5 text-xs font-semibold text-[#F7F5EF] bg-[#183C32]/80 backdrop-blur-sm px-2.5 py-1 rounded border border-[#E8E0D2]/20">
                  <span className="text-sm">{country.flag}</span>
                  <span className="tracking-wide uppercase text-[10px] text-[#C4A46A]">{country.region}</span>
                </div>

                {/* Safety Score Indicator */}
                <div className="absolute top-3 right-3 flex items-center space-x-1 text-[11px] font-semibold text-emerald-300 bg-[#183C32]/80 backdrop-blur-sm px-2 py-0.5 rounded border border-[#E8E0D2]/20">
                  <Shield className="w-3 h-3 text-emerald-400" />
                  <span>{country.safetyRating} / 5</span>
                </div>

                {/* Capital & Name on Overlay */}
                <div className="absolute bottom-3 left-3 right-3">
                  <span className="text-[11px] text-[#C4A46A] font-medium block">
                    Capital: {country.capital}
                  </span>
                  <h3 className="text-xl font-serif font-bold text-[#F7F5EF] leading-tight truncate">
                    {country.name}
                  </h3>
                </div>
              </div>

              {/* Country Details Card Body */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <p className="text-xs text-[#262824]/80 line-clamp-2 leading-relaxed font-light">
                  {country.introduction}
                </p>

                <div className="border-t border-[#E8E0D2] pt-2 space-y-1.5 text-xs text-[#262824]/80">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#262824]/60">Currency:</span>
                    <span className="font-semibold text-[#183C32]">
                      {country.currency.name} ({country.currency.code})
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#262824]/60">Best Months:</span>
                    <span className="font-semibold text-[#183C32] truncate max-w-[140px]">
                      {country.bestMonths.slice(0, 3).join(', ')}
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <button className="w-full py-2 px-3 rounded-lg bg-[#F7F5EF] group-hover:bg-[#183C32] text-[#183C32] group-hover:text-[#F7F5EF] text-xs font-semibold transition border border-[#E8E0D2] flex items-center justify-center space-x-1.5">
                    <span>Explore Country Profile</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#C4A46A]" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
