import React, { useState } from 'react';
import { RentalVehicle } from '../types/travel';
import {
  Car,
  Phone,
  ShieldCheck,
  Fuel,
} from 'lucide-react';
import { formatCurrency } from '../utils/travelCalculator';

interface RentalsSectionProps {
  rentals: RentalVehicle[];
  selectedCurrency: string;
  currencyRate: number;
}

export const RentalsSection: React.FC<RentalsSectionProps> = ({
  rentals,
  selectedCurrency,
  currencyRate,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const categories = ['All', 'Scooter', 'Adventure Bike', 'Car', 'SUV'];

  const filteredRentals = rentals.filter((r) => {
    if (categoryFilter === 'All') return true;
    return r.category.toLowerCase() === categoryFilter.toLowerCase();
  });

  return (
    <section className="py-16 bg-[#FFFFFF] border-b border-[#E8E0D2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-4 border-b border-[#E8E0D2] gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-[#C4A46A] mb-1">
              <Car className="w-3.5 h-3.5" />
              <span>Verified Local Vehicle Fleet</span>
            </div>
            <h2 className="text-3xl font-serif font-bold text-[#183C32] tracking-tight">
              Bike, Scooter & Car Rentals
            </h2>
            <p className="text-sm text-[#262824]/75 mt-1 font-light">
              Explore freely with verified self-drive vehicles, alpine touring bikes, and island scooters. Transparent deposits and IDP rules.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center space-x-1.5 overflow-x-auto scrollbar-none py-1">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategoryFilter(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  categoryFilter === c
                    ? 'bg-[#183C32] text-[#F7F5EF] font-bold shadow-sm'
                    : 'bg-[#F7F5EF] text-[#262824] hover:text-[#183C32] border border-[#E8E0D2]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Rentals Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredRentals.map((rental) => (
            <div
              key={rental.id}
              className="bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#E8E0D2] hover:border-[#C4A46A] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 w-full overflow-hidden bg-[#262824]">
                  <img
                    src={rental.image}
                    alt={rental.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#183C32]/80 via-transparent to-transparent"></div>

                  <span className="absolute top-3 left-3 bg-[#183C32]/85 backdrop-blur-sm text-[#F7F5EF] text-[10px] uppercase font-semibold px-2 py-0.5 rounded border border-[#E8E0D2]/20">
                    {rental.category} · {rental.city}
                  </span>
                </div>

                <div className="p-4 space-y-2">
                  <h3 className="font-serif font-bold text-[#183C32] text-base leading-tight">
                    {rental.name}
                  </h3>
                  <p className="text-xs text-[#262824]/70">
                    {rental.providerName}
                  </p>

                  <div className="border-t border-[#E8E0D2] pt-2 space-y-1 text-xs text-[#262824]/80">
                    <div className="flex justify-between text-[11px]">
                      <span>Fuel Policy:</span>
                      <span className="font-semibold text-[#183C32] truncate max-w-[120px]">{rental.fuelPolicy}</span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span>Deposit:</span>
                      <span className="font-semibold text-[#183C32]">
                        {formatCurrency(rental.depositUSD, selectedCurrency, { USD: 1.0, [selectedCurrency]: currencyRate })}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span>Requirements:</span>
                      <span className="font-semibold text-[#183C32]">
                        Min. {rental.minimumAge} yrs · {rental.idpRequired ? 'IDP' : 'National'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 pt-0 border-t border-[#E8E0D2] mt-3 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-[#262824]/60 uppercase block">Daily Rate</span>
                  <span className="text-sm font-serif font-bold text-[#183C32]">
                    {formatCurrency(rental.dailyRateUSD, selectedCurrency, { USD: 1.0, [selectedCurrency]: currencyRate })}
                  </span>
                  <span className="text-[10px] text-[#262824]/60"> / day</span>
                </div>

                <a
                  href={`tel:${rental.contactPhone}`}
                  className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-[#183C32] hover:bg-[#225244] text-[#F7F5EF] text-xs font-semibold transition"
                >
                  <Phone className="w-3 h-3 text-[#C4A46A]" />
                  <span>Call</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
