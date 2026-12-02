import React, { useState } from 'react';
import { Destination } from '../types/travel';
import {
  calculateDistanceKm,
  calculateTransportOptions,
  identifySmartChoices,
  TransportOption,
} from '../utils/travelCalculator';
import {
  X,
  MapPin,
  Plane,
  Train,
  Bus,
  Car,
  Compass,
  ArrowRight,
  Sparkles,
  DollarSign,
  Clock,
  ShieldCheck,
  Award,
  Layers,
  Leaf,
  Info,
} from 'lucide-react';

interface JourneyCalculatorModalProps {
  destination: Destination | null;
  originCity: string;
  onClose: () => void;
  onOpenTripBudget: (destination: Destination, transportOption: TransportOption) => void;
  selectedCurrency: string;
  currencyRate: number;
}

export const JourneyCalculatorModal: React.FC<JourneyCalculatorModalProps> = ({
  destination,
  originCity,
  onClose,
  onOpenTripBudget,
  selectedCurrency,
  currencyRate,
}) => {
  if (!destination) return null;

  const [currentOrigin, setCurrentOrigin] = useState(originCity || 'Mumbai, India');
  const [selectedOptionId, setSelectedOptionId] = useState<string>('flight');

  // Coordinates lookup for typical global departure cities
  const cityCoords: Record<string, { lat: number; lng: number }> = {
    mumbai: { lat: 19.0760, lng: 72.8777 },
    delhi: { lat: 28.6139, lng: 77.2090 },
    bengaluru: { lat: 12.9716, lng: 77.5946 },
    london: { lat: 51.5074, lng: -0.1278 },
    'new york': { lat: 40.7128, lng: -74.0060 },
    tokyo: { lat: 35.6762, lng: 139.6503 },
    paris: { lat: 48.8566, lng: 2.3522 },
    sydney: { lat: -33.8688, lng: 151.2093 },
    dubai: { lat: 25.2048, lng: 55.2708 },
    singapore: { lat: 1.3521, lng: 103.8198 },
    berlin: { lat: 52.5200, lng: 13.4050 },
    rome: { lat: 41.9028, lng: 12.4964 },
    zurich: { lat: 47.3769, lng: 8.5417 },
  };

  const lookupKey = Object.keys(cityCoords).find((k) =>
    currentOrigin.toLowerCase().includes(k)
  );
  const originCoord = lookupKey ? cityCoords[lookupKey] : { lat: 28.6139, lng: 77.2090 };

  // Calculate distance
  const distanceKm = calculateDistanceKm(
    originCoord.lat,
    originCoord.lng,
    destination.lat,
    destination.lng
  );

  const isCrossCountry = distanceKm > 1000;
  const transportOptions = calculateTransportOptions(distanceKm, isCrossCountry);
  const smartChoices = identifySmartChoices(transportOptions);

  const selectedOption =
    transportOptions.find((o) => o.id === selectedOptionId) || transportOptions[0];

  const toLocal = (usd: number) => Math.round(usd * (currencyRate > 0 ? currencyRate : 1));

  // Savings between flight and cheapest
  const flightOption = transportOptions.find((o) => o.type === 'flight');
  const cheapestOption = smartChoices.cheapest;
  const savingsUSD =
    flightOption && cheapestOption
      ? Math.max(0, flightOption.estimatedCostUSD - cheapestOption.estimatedCostUSD)
      : 0;

  const getTransportIcon = (type: string) => {
    switch (type) {
      case 'flight':
        return <Plane className="w-5 h-5 text-cyan-400" />;
      case 'train':
        return <Train className="w-5 h-5 text-emerald-400" />;
      case 'bus':
        return <Bus className="w-5 h-5 text-amber-400" />;
      case 'car':
        return <Car className="w-5 h-5 text-blue-400" />;
      case 'bike':
        return <Compass className="w-5 h-5 text-purple-400" />;
      default:
        return <Plane className="w-5 h-5 text-teal-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-750 rounded-3xl shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="bg-slate-950 p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-teal-500/10 text-teal-300 border border-teal-500/30">
                  Signature Feature
                </span>
                <span className="text-xs text-slate-400">Doorstep Journey Engine</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white font-serif tracking-tight mt-0.5">
                Travel from My Home to {destination.name}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1 text-xs sm:text-sm">
          {/* Origin & Destination Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950/80 p-4 rounded-2xl border border-slate-800">
            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Your Starting Location (Home / Current City)
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teal-400" />
                <input
                  type="text"
                  value={currentOrigin}
                  onChange={(e) => setCurrentOrigin(e.target.value)}
                  placeholder="Enter starting city (e.g. Mumbai, Tokyo, London)"
                  className="w-full pl-9 pr-3 py-2 bg-slate-900 text-sm text-white rounded-xl border border-slate-700 focus:outline-none focus:border-teal-400 transition"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Final Target Destination
              </label>
              <div className="p-2 bg-slate-900/90 rounded-xl border border-slate-700/80 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block truncate">{destination.name}</span>
                  <span className="text-[11px] text-teal-400 truncate block">
                    {destination.city}, {destination.countryName}
                  </span>
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                  <span className="text-[10px] text-slate-500 block uppercase">Total Distance</span>
                  <span className="text-xs font-bold text-white font-mono">
                    {distanceKm.toLocaleString()} km
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* SMART TRAVEL CHOICE Badges Banner */}
          <div className="bg-gradient-to-r from-teal-950/40 via-cyan-950/30 to-slate-900 p-4 rounded-2xl border border-teal-500/30">
            <div className="flex items-center space-x-2 text-teal-300 font-bold text-xs mb-3">
              <Award className="w-4 h-4 text-teal-400" />
              <span>SMART TRAVEL CHOICES FOR THIS ROUTE</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              {/* Cheapest */}
              <div
                onClick={() => setSelectedOptionId(smartChoices.cheapest.id)}
                className={`p-3 rounded-xl border transition cursor-pointer ${
                  selectedOptionId === smartChoices.cheapest.id
                    ? 'bg-teal-500/20 border-teal-400 text-white'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span className="text-[10px] uppercase font-bold text-emerald-400 block mb-0.5">
                  ★ Cheapest Option
                </span>
                <span className="font-bold text-white text-xs block truncate">
                  {smartChoices.cheapest.name}
                </span>
                <span className="text-xs font-extrabold text-teal-300 mt-1 block">
                  {selectedCurrency} {toLocal(smartChoices.cheapest.estimatedCostUSD)}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  {smartChoices.cheapest.durationFormatted}
                </span>
              </div>

              {/* Fastest */}
              <div
                onClick={() => setSelectedOptionId(smartChoices.fastest.id)}
                className={`p-3 rounded-xl border transition cursor-pointer ${
                  selectedOptionId === smartChoices.fastest.id
                    ? 'bg-cyan-500/20 border-cyan-400 text-white'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span className="text-[10px] uppercase font-bold text-cyan-400 block mb-0.5">
                  ⚡ Fastest Option
                </span>
                <span className="font-bold text-white text-xs block truncate">
                  {smartChoices.fastest.name}
                </span>
                <span className="text-xs font-extrabold text-cyan-300 mt-1 block">
                  {selectedCurrency} {toLocal(smartChoices.fastest.estimatedCostUSD)}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  {smartChoices.fastest.durationFormatted}
                </span>
              </div>

              {/* Best Value */}
              <div
                onClick={() => setSelectedOptionId(smartChoices.bestValue.id)}
                className={`p-3 rounded-xl border transition cursor-pointer ${
                  selectedOptionId === smartChoices.bestValue.id
                    ? 'bg-amber-500/20 border-amber-400 text-white'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span className="text-[10px] uppercase font-bold text-amber-400 block mb-0.5">
                  ⚖ Best Value
                </span>
                <span className="font-bold text-white text-xs block truncate">
                  {smartChoices.bestValue.name}
                </span>
                <span className="text-xs font-extrabold text-amber-300 mt-1 block">
                  {selectedCurrency} {toLocal(smartChoices.bestValue.estimatedCostUSD)}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  {smartChoices.bestValue.durationFormatted}
                </span>
              </div>

              {/* Best Solo */}
              <div
                onClick={() => setSelectedOptionId(smartChoices.bestSolo.id)}
                className={`p-3 rounded-xl border transition cursor-pointer ${
                  selectedOptionId === smartChoices.bestSolo.id
                    ? 'bg-purple-500/20 border-purple-400 text-white'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span className="text-[10px] uppercase font-bold text-purple-400 block mb-0.5">
                  🎒 Best for Solo
                </span>
                <span className="font-bold text-white text-xs block truncate">
                  {smartChoices.bestSolo.name}
                </span>
                <span className="text-xs font-extrabold text-purple-300 mt-1 block">
                  {selectedCurrency} {toLocal(smartChoices.bestSolo.estimatedCostUSD)}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  {smartChoices.bestSolo.durationFormatted}
                </span>
              </div>
            </div>

            {/* Savings Callout */}
            {savingsUSD > 0 && (
              <div className="mt-3 pt-3 border-t border-teal-500/20 flex items-center space-x-2 text-xs text-teal-300">
                <Sparkles className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>
                  Tip: Choosing <strong>{cheapestOption.name}</strong> instead of commercial flight saves you approximately{' '}
                  <strong className="text-amber-300 font-bold">
                    {selectedCurrency} {toLocal(savingsUSD)}
                  </strong>{' '}
                  per traveller!
                </span>
              </div>
            )}
          </div>

          {/* Multimodal Transport Options Comparison Table */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Available Transport Modes Compared
            </h3>
            <div className="space-y-2">
              {transportOptions.map((opt) => {
                const isSelected = opt.id === selectedOptionId;
                return (
                  <div
                    key={opt.id}
                    onClick={() => setSelectedOptionId(opt.id)}
                    className={`p-3.5 rounded-2xl border transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-slate-900 border-teal-400 shadow-md shadow-teal-500/10'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center flex-shrink-0">
                        {getTransportIcon(opt.type)}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="font-bold text-white text-sm">{opt.name}</h4>
                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                            {opt.convenience}
                          </span>
                        </div>
                        <p className="text-slate-400 text-[11px] mt-0.5 line-clamp-1">
                          {opt.bookingNote}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-6 self-end sm:self-auto">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-500 block uppercase">Duration</span>
                        <span className="font-bold text-white text-xs">{opt.durationFormatted}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-500 block uppercase">Estimated Cost</span>
                        <span className="font-extrabold text-teal-400 text-sm">
                          {selectedCurrency} {toLocal(opt.estimatedCostUSD)}
                        </span>
                      </div>
                      <div className="text-right hidden md:block">
                        <span className="text-[10px] text-slate-500 block uppercase">Carbon Est.</span>
                        <span className="text-[11px] text-slate-400 flex items-center justify-end space-x-0.5">
                          <Leaf className="w-3 h-3 text-emerald-400" />
                          <span>{opt.co2Kg} kg</span>
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Journey Legs Route Breakdown */}
          <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 text-xs">
            <h4 className="font-bold text-white mb-2 flex items-center space-x-1.5">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Door-to-Door Journey Route Blueprint</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Step 1</span>
                <span className="font-bold text-white block mt-0.5">Home Departure</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">{currentOrigin}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Step 2</span>
                <span className="font-bold text-white block mt-0.5">Transit Hub</span>
                <span className="text-[10px] text-teal-400 block mt-0.5">
                  {selectedOption.type === 'flight' ? 'Airport Terminal' : 'Express Station'}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Step 3</span>
                <span className="font-bold text-white block mt-0.5">Intercity Transit</span>
                <span className="text-[10px] text-white block mt-0.5">{selectedOption.name}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Step 4</span>
                <span className="font-bold text-white block mt-0.5">Arrival City</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">{destination.city}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Step 5</span>
                <span className="font-bold text-teal-300 block mt-0.5">Attraction Site</span>
                <span className="text-[10px] text-white block mt-0.5">{destination.name}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer CTA */}
        <div className="bg-slate-950 p-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-400 text-center sm:text-left">
            Selected Transport:{' '}
            <span className="font-bold text-white">{selectedOption.name}</span> (approx{' '}
            <strong className="text-teal-400">
              {selectedCurrency} {toLocal(selectedOption.estimatedCostUSD)}
            </strong>{' '}
            one-way)
          </div>
          <button
            onClick={() => onOpenTripBudget(destination, selectedOption)}
            className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-teal-400 to-cyan-500 hover:from-teal-300 hover:to-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-teal-500/20 flex items-center justify-center space-x-2 transition"
          >
            <span>Launch Complete Trip Cost Calculator</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
