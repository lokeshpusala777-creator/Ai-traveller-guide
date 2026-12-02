import React from 'react';
import { Country, Destination } from '../types/travel';
import {
  X,
  MapPin,
  Globe,
  Clock,
  Phone,
  Zap,
  Car,
  Calendar,
  ShieldAlert,
  ShieldCheck,
  ExternalLink,
  DollarSign,
  Compass,
} from 'lucide-react';

interface CountryModalProps {
  country: Country | null;
  destinations: Destination[];
  onClose: () => void;
  onSelectDestination: (destination: Destination) => void;
}

export const CountryModal: React.FC<CountryModalProps> = ({
  country,
  destinations,
  onClose,
  onSelectDestination,
}) => {
  if (!country) return null;

  const countryDestinations = destinations.filter(
    (d) => d.countryId === country.id
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden my-8 max-h-[92vh] flex flex-col">
        {/* Modal Header with Hero Image */}
        <div className="relative h-64 sm:h-80 w-full overflow-hidden flex-shrink-0">
          <img
            src={country.heroImage}
            alt={country.name}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white flex items-center justify-center backdrop-blur-md border border-slate-700 transition"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Country Name & Badges on Hero */}
          <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="flex items-center space-x-2 mb-1.5">
                <span className="text-3xl">{country.flag}</span>
                <span className="text-xs uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
                  {country.region}
                </span>
                <span className="text-xs font-semibold text-slate-300">
                  Capital: {country.capital}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-serif tracking-tight">
                {country.name}
              </h1>
            </div>

            {/* Official Website */}
            <a
              href={country.officialTourismUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold transition shadow-lg self-start sm:self-auto"
            >
              <span>Official Tourism Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Scrollable Modal Content */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1">
          {/* Introduction */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              About {country.name}
            </h3>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-normal">
              {country.introduction}
            </p>
          </div>

          {/* Key Travel Essentials Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950/60 p-4 rounded-2xl border border-slate-800 text-xs">
            <div>
              <span className="text-slate-400 block mb-0.5">Currency</span>
              <span className="font-bold text-teal-300">
                {country.currency.name} ({country.currency.symbol} {country.currency.code})
              </span>
              <span className="text-[10px] text-slate-500 block">
                1 USD ≈ {country.currency.rateToUSD} {country.currency.code}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Languages</span>
              <span className="font-bold text-white truncate block">
                {country.languages.join(', ')}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Time Zone</span>
              <span className="font-bold text-white truncate block">
                {country.timeZone}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Calling Code</span>
              <span className="font-bold text-white">
                {country.callingCode}
              </span>
            </div>
          </div>

          {/* Entry & Visa Summary */}
          <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/60 flex items-start space-x-3 text-xs">
            <Globe className="w-5 h-5 text-teal-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-white mb-0.5">Visa & Entry Guidelines</h4>
              <p className="text-slate-300 leading-relaxed">{country.visaSummary}</p>
            </div>
          </div>

          {/* Climate & Best Visiting Months */}
          <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/60 text-xs space-y-2">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-amber-400" />
              <h4 className="font-bold text-white">Best Travel Months & Climate</h4>
            </div>
            <p className="text-slate-300">{country.climateSummary}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {country.bestMonths.map((month) => (
                <span
                  key={month}
                  className="px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-semibold"
                >
                  {month}
                </span>
              ))}
            </div>
          </div>

          {/* Utilities & Driving Rules */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
              <div className="flex items-center space-x-1.5 text-slate-400 mb-1">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-semibold">Electricity & Plugs</span>
              </div>
              <p className="text-white font-bold">{country.plugTypes.join(', ')}</p>
              <p className="text-slate-400 text-[11px]">{country.voltage}</p>
            </div>

            <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
              <div className="flex items-center space-x-1.5 text-slate-400 mb-1">
                <Car className="w-3.5 h-3.5 text-cyan-400" />
                <span className="font-semibold">Driving Side</span>
              </div>
              <p className="text-white font-bold capitalize">
                Drive on the {country.drivingSide}
              </p>
              <p className="text-slate-400 text-[11px]">IDP recommended for tourists</p>
            </div>

            <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
              <div className="flex items-center space-x-1.5 text-slate-400 mb-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-semibold">Daily Budget Est.</span>
              </div>
              <p className="text-white font-bold">
                ${country.averageDailyBudgetUSD.budget} - ${country.averageDailyBudgetUSD.luxury}
              </p>
              <p className="text-slate-400 text-[11px]">Budget to Luxury/day</p>
            </div>
          </div>

          {/* Verified Emergency Contacts */}
          <div className="bg-red-950/20 p-4 rounded-2xl border border-red-900/40 text-xs">
            <div className="flex items-center space-x-2 text-red-400 mb-2">
              <ShieldAlert className="w-4 h-4" />
              <h4 className="font-bold text-red-300">Verified Emergency Assistance</h4>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="bg-slate-950/60 p-2.5 rounded-lg border border-red-900/30">
                <span className="text-slate-400 block text-[10px]">Police</span>
                <span className="text-sm font-extrabold text-white">
                  {country.emergencyNumbers.police}
                </span>
              </div>
              <div className="bg-slate-950/60 p-2.5 rounded-lg border border-red-900/30">
                <span className="text-slate-400 block text-[10px]">Ambulance</span>
                <span className="text-sm font-extrabold text-white">
                  {country.emergencyNumbers.ambulance}
                </span>
              </div>
              <div className="bg-slate-950/60 p-2.5 rounded-lg border border-red-900/30">
                <span className="text-slate-400 block text-[10px]">Fire Brigade</span>
                <span className="text-sm font-extrabold text-white">
                  {country.emergencyNumbers.fire}
                </span>
              </div>
              {country.emergencyNumbers.touristHelp && (
                <div className="bg-slate-950/60 p-2.5 rounded-lg border border-red-900/30">
                  <span className="text-slate-400 block text-[10px]">Tourist Helpline</span>
                  <span className="text-sm font-extrabold text-teal-400">
                    {country.emergencyNumbers.touristHelp}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Verified Destinations in this Country */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white flex items-center space-x-1.5">
                <Compass className="w-4 h-4 text-teal-400" />
                <span>Verified Destinations in {country.name}</span>
              </h3>
              <span className="text-xs text-slate-400">
                {countryDestinations.length} Verified Locations
              </span>
            </div>

            {countryDestinations.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {countryDestinations.map((dest) => (
                  <div
                    key={dest.id}
                    onClick={() => {
                      onClose();
                      onSelectDestination(dest);
                    }}
                    className="p-3 bg-slate-950/70 hover:bg-slate-800 rounded-xl border border-slate-800 hover:border-teal-500/50 flex space-x-3 cursor-pointer transition"
                  >
                    <img
                      src={dest.heroImage}
                      alt={dest.name}
                      className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-white truncate">
                        {dest.name}
                      </h4>
                      <p className="text-[11px] text-teal-400 font-medium">
                        {dest.category}
                      </p>
                      <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                        {dest.shortIntro}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">
                Destination catalog for {country.name} is synchronized and indexed in the global database.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
