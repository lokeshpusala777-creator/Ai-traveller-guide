import React, { useState } from 'react';
import { FoodItem, Restaurant } from '../types/travel';
import {
  Utensils,
  MapPin,
  Clock,
  Sparkles,
  AlertTriangle,
  Award,
} from 'lucide-react';
import { formatCurrency } from '../utils/travelCalculator';

interface FoodSectionProps {
  foods: FoodItem[];
  restaurants: Restaurant[];
  selectedCurrency: string;
  currencyRate: number;
}

export const FoodSection: React.FC<FoodSectionProps> = ({
  foods,
  restaurants,
  selectedCurrency,
  currencyRate,
}) => {
  const [dietaryFilter, setDietaryFilter] = useState<string>('All');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);

  const dietaryOptions = ['All', 'Vegetarian', 'Vegan', 'Non-Vegetarian', 'Seafood'];

  const filteredFoods = foods.filter((f) => {
    if (dietaryFilter === 'All') return true;
    return f.dietary.toLowerCase() === dietaryFilter.toLowerCase();
  });

  return (
    <section className="py-16 bg-[#F7F5EF] border-b border-[#E8E0D2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-4 border-b border-[#E8E0D2] gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-[#C4A46A] mb-1">
              <Utensils className="w-3.5 h-3.5" />
              <span>Global Culinary Discovery & Food Trails</span>
            </div>
            <h2 className="text-3xl font-serif font-bold text-[#183C32] tracking-tight">
              Famous Foods & Authentic Flavors
            </h2>
            <p className="text-sm text-[#262824]/75 mt-1 font-light">
              Signature national dishes, market street eats, allergens, dietary designations, and verified restaurant tables.
            </p>
          </div>

          {/* Dietary Filter Buttons */}
          <div className="flex items-center space-x-1.5 overflow-x-auto scrollbar-none py-1">
            {dietaryOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setDietaryFilter(opt)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  dietaryFilter === opt
                    ? 'bg-[#183C32] text-[#F7F5EF] font-bold shadow-sm'
                    : 'bg-white text-[#262824] hover:text-[#183C32] border border-[#E8E0D2]'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Foods Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredFoods.map((food) => (
            <div
              key={food.id}
              onClick={() => setSelectedFood(food)}
              className="bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#E8E0D2] hover:border-[#C4A46A] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer transform hover:-translate-y-1"
            >
              <div>
                <div className="relative h-44 w-full overflow-hidden bg-[#262824]">
                  <img
                    src={food.image}
                    alt={food.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#183C32]/80 via-transparent to-transparent"></div>

                  <span className="absolute top-3 left-3 bg-[#183C32]/85 backdrop-blur-sm text-[#F7F5EF] text-[10px] uppercase font-semibold px-2 py-0.5 rounded border border-[#E8E0D2]/20">
                    {food.dietary} · {food.type}
                  </span>

                  <span className="absolute bottom-3 left-3 text-xs font-serif font-bold text-[#F7F5EF]">
                    {food.countryName}
                  </span>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-1">
                    <h3 className="font-serif font-bold text-[#183C32] text-base leading-tight">
                      {food.name}
                    </h3>
                    <span className="text-xs font-mono font-bold text-[#183C32] shrink-0">
                      ~{formatCurrency(food.approxPriceUSD, selectedCurrency, { USD: 1.0, [selectedCurrency]: currencyRate })}
                    </span>
                  </div>

                  <p className="text-xs text-[#262824]/80 line-clamp-2 leading-relaxed font-light">
                    {food.description}
                  </p>

                  <div className="border-t border-[#E8E0D2] pt-2 text-[11px] text-[#262824]/70">
                    <strong className="text-[#183C32]">Where to try:</strong> {food.whereToTry}
                  </div>
                </div>
              </div>

              <div className="p-4 pt-0">
                <button className="w-full py-1.5 px-3 rounded-lg bg-[#F7F5EF] hover:bg-[#183C32] text-[#183C32] hover:text-[#F7F5EF] text-xs font-semibold transition border border-[#E8E0D2] text-center">
                  View Dish Details
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
