import React, { useState } from 'react';
import { Destination, Hotel, FoodItem, RentalVehicle } from '../types/travel';
import {
  X,
  MapPin,
  Clock,
  DollarSign,
  Camera,
  Users,
  Compass,
  ShieldAlert,
  ShieldCheck,
  Star,
  ExternalLink,
  Navigation,
  Check,
  Building,
  Utensils,
  Car,
} from 'lucide-react';

interface DestinationDetailModalProps {
  destination: Destination | null;
  hotels: Hotel[];
  foods: FoodItem[];
  rentals: RentalVehicle[];
  onClose: () => void;
  onLaunchJourneyCalculator: (destination: Destination) => void;
  isSaved: boolean;
  onToggleSave: (destId: string) => void;
}

export const DestinationDetailModal: React.FC<DestinationDetailModalProps> = ({
  destination,
  hotels,
  foods,
  rentals,
  onClose,
  onLaunchJourneyCalculator,
  isSaved,
  onToggleSave,
}) => {
  if (!destination) return null;

  const [activeImage, setActiveImage] = useState(destination.heroImage);

  // Filter nearby items
  const nearbyHotels = hotels.filter(
    (h) => h.destinationId === destination.id || h.countryId === destination.countryId
  );
  const countryFoods = foods.filter((f) => f.countryId === destination.countryId);
  const nearbyRentals = rentals.filter((r) => r.countryId === destination.countryId);

  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${destination.lat},${destination.lng}`;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-750 rounded-3xl shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col">
        {/* Header Hero Area */}
        <div className="relative h-72 sm:h-96 w-full overflow-hidden bg-slate-950 flex-shrink-0">
          <img
            src={activeImage}
            alt={destination.name}
            className="w-full h-full object-cover object-center transition-all duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/30 to-transparent"></div>

          {/* Close & Save Buttons */}
          <div className="absolute top-4 right-4 z-10 flex items-center space-x-2">
            <button
              onClick={() => onToggleSave(destination.id)}
              className={`p-2.5 rounded-full backdrop-blur-md border transition ${
                isSaved
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-slate-950/70 text-slate-300 hover:text-white border-slate-700'
              }`}
            >
              <Star className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
            </button>
            <button
              onClick={onClose}
              className="p-2.5 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white backdrop-blur-md border border-slate-700 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Image Attribution Tag */}
          <div className="absolute top-4 left-4 z-10">
            <span className="px-2.5 py-1 rounded-full bg-slate-950/70 backdrop-blur-md text-[10px] text-slate-400 border border-slate-800">
              Photo: {destination.imageAttribution}
            </span>
          </div>

          {/* Title and Key Identifiers on Hero */}
          <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-bold">
                  {destination.category}
                </span>
                <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold">
                  <ShieldCheck className="w-3 h-3" />
                  <span>{destination.verificationStatus}</span>
                </span>
                <span className="text-xs text-slate-300 font-medium flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-teal-400" />
                  <span>
                    {destination.city}, {destination.region}, {destination.countryName}
                  </span>
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white font-serif tracking-tight">
                {destination.name}
              </h1>
            </div>

            {/* Launch Journey Calculator Button */}
            <button
              onClick={() => {
                onClose();
                onLaunchJourneyCalculator(destination);
              }}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 hover:from-teal-300 hover:to-cyan-300 text-slate-950 font-bold text-xs shadow-lg shadow-teal-500/20 transition transform hover:-translate-y-0.5 self-start sm:self-auto"
            >
              <Navigation className="w-4 h-4" />
              <span>Travel From My Home</span>
            </button>
          </div>
        </div>

        {/* Gallery Thumbnails Strip */}
        {destination.galleryImages.length > 0 && (
          <div className="bg-slate-950 px-6 py-2.5 border-b border-slate-800 flex items-center space-x-2 overflow-x-auto scrollbar-none">
            <button
              onClick={() => setActiveImage(destination.heroImage)}
              className={`relative h-12 w-16 rounded-lg overflow-hidden flex-shrink-0 border-2 transition ${
                activeImage === destination.heroImage ? 'border-teal-400' : 'border-transparent opacity-60'
              }`}
            >
              <img src={destination.heroImage} alt="Hero" className="w-full h-full object-cover" />
            </button>
            {destination.galleryImages.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImage(img)}
                className={`relative h-12 w-16 rounded-lg overflow-hidden flex-shrink-0 border-2 transition ${
                  activeImage === img ? 'border-teal-400' : 'border-transparent opacity-60'
                }`}
              >
                <img src={img} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        {/* Scrollable Content Body */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1 text-xs sm:text-sm">
          {/* Identity & Address */}
          <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                Exact Verified Physical Location
              </span>
              <p className="text-white font-medium">{destination.address}</p>
              <span className="text-[11px] text-teal-400 font-mono mt-0.5 block">
                GPS: {destination.lat.toFixed(4)}° N, {destination.lng.toFixed(4)}° E
              </span>
            </div>
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-300 text-xs font-semibold self-start sm:self-auto transition"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Description & Why People Visit */}
          <div className="space-y-3">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Detailed Overview
              </h3>
              <p className="text-slate-200 leading-relaxed font-normal">
                {destination.description}
              </p>
            </div>
            <div className="bg-slate-800/40 p-3.5 rounded-xl border border-slate-700/60">
              <span className="text-xs font-bold text-teal-300 block mb-1">
                Why Travelers Visit
              </span>
              <p className="text-slate-300 leading-relaxed font-normal">
                {destination.whyVisit}
              </p>
            </div>
          </div>

          {/* Unique Highlights */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Must-See Highlights & Experiences
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {destination.uniqueHighlights.map((hl, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center space-x-2"
                >
                  <div className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3" />
                  </div>
                  <span className="text-slate-200 text-xs font-medium">{hl}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Visitor Essentials Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950/70 p-4 rounded-2xl border border-slate-800 text-xs">
            <div>
              <span className="text-slate-400 block mb-0.5">Opening Hours</span>
              <span className="font-bold text-white block truncate">{destination.openingHours}</span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Admission Fee</span>
              <span className="font-bold text-teal-300 block">
                {destination.entryFeeUSD === 0 ? 'Free Entry' : `$${destination.entryFeeUSD} USD`}
              </span>
              <span className="text-[10px] text-slate-500 block truncate">
                {destination.entryFeeLocalText}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Best Visiting Time</span>
              <span className="font-bold text-amber-300 block truncate">
                {destination.bestVisitingTime}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Crowd Levels</span>
              <span className="font-bold text-white block">{destination.crowdLevel}</span>
            </div>
          </div>

          {/* Accessibility, Family & Photography Guidelines */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
              <span className="font-bold text-white block mb-1">Accessibility</span>
              <p className="text-slate-400 leading-relaxed">{destination.accessibility}</p>
            </div>
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
              <span className="font-bold text-white block mb-1">Family Suitability</span>
              <p className="text-slate-400 leading-relaxed">
                {destination.familyFriendly
                  ? 'Highly suitable for families and children of all age groups.'
                  : 'Challenging terrain; caution advised for young children or seniors.'}
              </p>
            </div>
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
              <span className="font-bold text-white block mb-1 flex items-center space-x-1">
                <Camera className="w-3.5 h-3.5 text-cyan-400" />
                <span>Photography</span>
              </span>
              <p className="text-slate-400 leading-relaxed">{destination.photographyNotes}</p>
            </div>
          </div>

          {/* Safety & Precautions */}
          <div className="bg-red-950/20 p-4 rounded-2xl border border-red-900/40 text-xs">
            <div className="flex items-center space-x-2 text-red-400 mb-2">
              <ShieldAlert className="w-4 h-4" />
              <h4 className="font-bold text-red-300">Verified Safety Precautions & Warnings</h4>
            </div>
            <ul className="space-y-1.5 list-disc list-inside text-slate-300 leading-relaxed">
              {destination.safetyPrecautions.map((precaution, idx) => (
                <li key={idx}>{precaution}</li>
              ))}
            </ul>
          </div>

          {/* Nearby Accommodations */}
          {nearbyHotels.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center space-x-1.5">
                <Building className="w-4 h-4 text-cyan-400" />
                <span>Nearby Accommodation Options</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {nearbyHotels.slice(0, 2).map((h) => (
                  <div
                    key={h.id}
                    className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex space-x-3 items-center"
                  >
                    <img src={h.image} alt={h.name} className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h5 className="font-bold text-white text-xs truncate">{h.name}</h5>
                      <span className="text-[11px] text-teal-400 font-semibold block">
                        {h.category} · ${h.pricePerNightUSD}/night
                      </span>
                      <span className="text-[10px] text-slate-400 block truncate">
                        {h.distanceFromAttractionKm} km from attraction
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Local Signature Food */}
          {countryFoods.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center space-x-1.5">
                <Utensils className="w-4 h-4 text-amber-400" />
                <span>Famous Local Dishes to Try</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {countryFoods.slice(0, 2).map((f) => (
                  <div
                    key={f.id}
                    className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex space-x-3 items-center"
                  >
                    <img src={f.image} alt={f.name} className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h5 className="font-bold text-white text-xs truncate">{f.name}</h5>
                      <span className="text-[11px] text-amber-300 font-semibold block">
                        {f.dietary} · ~${f.approxPriceUSD}
                      </span>
                      <span className="text-[10px] text-slate-400 block truncate">
                        {f.tasteProfile}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
