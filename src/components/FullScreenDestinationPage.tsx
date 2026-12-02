import React, { useState } from 'react';
import { Destination, Hotel, FoodItem, RentalVehicle, UserPreferences } from '../types/travel';
import { getEnrichedDestinationData } from '../data/destinationDetails';
import { formatCurrency, calculateDistanceKm, calculateTransportOptions } from '../utils/travelCalculator';
import { PhotoLightbox } from './PhotoLightbox';
import { CrowdPopularityChart } from './CrowdPopularityChart';
import {
  ArrowLeft,
  Share2,
  Bookmark,
  Calendar,
  Compass,
  MapPin,
  Clock,
  Ticket,
  Camera,
  ShieldCheck,
  ShieldAlert,
  Star,
  ExternalLink,
  Car,
  Utensils,
  Building,
  CheckCircle2,
  DollarSign,
  AlertTriangle,
  Plane,
  Train,
  Bus,
  Bike,
  Navigation,
  Sparkles,
  Info,
  Heart,
  ChevronRight,
  Maximize2,
} from 'lucide-react';

interface FullScreenDestinationPageProps {
  destination: Destination;
  hotels: Hotel[];
  foods: FoodItem[];
  rentals: RentalVehicle[];
  onBack: () => void;
  onLaunchJourneyCalculator: (destination: Destination) => void;
  onOpenTripBudget: (destination: Destination, transportOption?: any) => void;
  onOpenTripPlanner: () => void;
  onOpenWanderAI: () => void;
  isSaved: boolean;
  onToggleSave: (destId: string) => void;
  selectedCurrency: string;
  currencyRate: number;
  userPreferences: UserPreferences;
}

export const FullScreenDestinationPage: React.FC<FullScreenDestinationPageProps> = ({
  destination,
  hotels,
  foods,
  rentals,
  onBack,
  onLaunchJourneyCalculator,
  onOpenTripBudget,
  onOpenTripPlanner,
  onOpenWanderAI,
  isSaved,
  onToggleSave,
  selectedCurrency,
  currencyRate,
  userPreferences,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'gallery' | 'location' | 'visitor' | 'crowds' | 'things-to-do' | 'travel' | 'hotels' | 'food' | 'rentals' | 'safety' | 'budget'>('overview');
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxInitialIndex, setLightboxInitialIndex] = useState(0);
  const [shareToast, setShareToast] = useState(false);
  const [foodDietaryFilter, setFoodDietaryFilter] = useState<'all' | 'Vegetarian' | 'Vegan' | 'Seafood'>('all');

  // Enrich with 10-15 genuine photos, crowd index, and deep destination metadata
  const enriched = getEnrichedDestinationData(
    destination.id,
    destination.name,
    destination.countryName,
    destination.category,
    destination.city,
    destination.heroImage,
    destination.galleryImages
  );

  const photos = enriched.photos;

  // Filter nearby items
  const nearbyHotels = hotels.filter(
    (h) => h.destinationId === destination.id || h.countryId === destination.countryId
  );
  const countryFoods = foods.filter((f) => {
    if (f.countryId !== destination.countryId) return false;
    if (foodDietaryFilter !== 'all' && f.dietary !== foodDietaryFilter) return false;
    return true;
  });
  const nearbyRentals = rentals.filter((r) => r.countryId === destination.countryId);

  // Compute travel from home
  const userLat = userPreferences.homeCoords?.lat || 28.6139;
  const userLng = userPreferences.homeCoords?.lng || 77.209;
  const distanceFromHome = calculateDistanceKm(userLat, userLng, destination.lat, destination.lng);
  const transportOptions = calculateTransportOptions(distanceFromHome, false);

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setShareToast(true);
    setTimeout(() => setShareToast(false), 3000);
  };

  const handleOpenPhoto = (index: number) => {
    setLightboxInitialIndex(index);
    setIsLightboxOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F7F5EF] text-[#262824] flex flex-col font-sans selection:bg-[#C4A46A]/30 selection:text-[#183C32]">
      {/* Toast Notification */}
      {shareToast && (
        <div className="fixed top-20 right-6 z-50 bg-[#183C32] text-[#F7F5EF] px-5 py-3 rounded-lg shadow-xl border border-[#C4A46A] text-sm flex items-center space-x-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-[#C4A46A]" />
          <span>Destination link copied to clipboard!</span>
        </div>
      )}

      {/* 1. Top Breadcrumb & Actions Bar */}
      <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E8E0D2] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Back & Breadcrumb */}
          <div className="flex items-center space-x-3 overflow-hidden">
            <button
              onClick={onBack}
              className="inline-flex items-center space-x-1.5 text-xs font-semibold uppercase tracking-wider text-[#183C32] hover:text-[#C4A46A] transition-colors shrink-0 bg-[#F7F5EF] hover:bg-[#E8E0D2] px-3 py-1.5 rounded-md border border-[#E8E0D2]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Return to Discoveries</span>
              <span className="sm:hidden">Back</span>
            </button>

            <nav aria-label="Breadcrumb" className="hidden md:flex items-center space-x-2 text-xs text-[#262824]/60 truncate">
              <span>WanderGuide</span>
              <span>/</span>
              <span>{destination.countryName}</span>
              <span>/</span>
              <span className="font-semibold text-[#183C32] truncate">{destination.name}</span>
            </nav>
          </div>

          {/* Right: Primary Actions */}
          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={handleShare}
              aria-label="Share Destination"
              className="p-2 rounded-lg text-[#262824] hover:text-[#183C32] hover:bg-[#F7F5EF] border border-[#E8E0D2] transition-colors"
            >
              <Share2 className="w-4 h-4" />
            </button>

            <button
              onClick={() => onToggleSave(destination.id)}
              aria-label={isSaved ? 'Remove from saved' : 'Save destination'}
              className={`inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-all ${
                isSaved
                  ? 'bg-[#C4A46A] text-[#183C32] border-[#C4A46A]'
                  : 'bg-white text-[#262824] hover:text-[#183C32] border-[#E8E0D2] hover:bg-[#F7F5EF]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
              <span className="hidden sm:inline">{isSaved ? 'Saved in Itinerary' : 'Save'}</span>
            </button>

            <button
              onClick={() => onLaunchJourneyCalculator(destination)}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-[#183C32] text-[#F7F5EF] hover:bg-[#225244] text-xs font-semibold transition-colors shadow-sm"
            >
              <Compass className="w-3.5 h-3.5 text-[#C4A46A]" />
              <span className="hidden sm:inline">From My Home</span>
              <span className="sm:hidden">Route</span>
            </button>

            <button
              onClick={onOpenTripPlanner}
              className="hidden lg:inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-[#C4A46A] text-[#183C32] hover:bg-[#b09057] text-xs font-bold transition-colors shadow-sm"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Plan Journey</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. Full-Screen Cinematic Destination Hero */}
      <section className="relative w-full h-[65vh] sm:h-[75vh] min-h-[480px] bg-[#183C32] overflow-hidden">
        <img
          src={destination.heroImage}
          alt={destination.name}
          className="w-full h-full object-cover object-center scale-100 transition-transform duration-700 hover:scale-105"
        />

        {/* Sophisticated Dual Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#183C32] via-[#183C32]/40 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#183C32]/80 via-transparent to-transparent"></div>

        {/* Photo Attribution Badge */}
        <div className="absolute top-6 left-6 z-10 flex items-center space-x-2">
          <span className="text-[11px] text-[#F7F5EF]/80 bg-[#183C32]/80 backdrop-blur-md px-3 py-1 rounded border border-[#E8E0D2]/20">
            Photography: {destination.imageAttribution}
          </span>
        </div>

        {/* Explore Gallery Floating Action */}
        <div className="absolute top-6 right-6 z-10">
          <button
            onClick={() => handleOpenPhoto(0)}
            className="inline-flex items-center space-x-2 bg-[#183C32]/90 hover:bg-[#183C32] text-[#F7F5EF] backdrop-blur-md px-4 py-2 rounded-lg border border-[#C4A46A]/60 shadow-lg text-xs font-semibold transition-all hover:scale-105"
          >
            <Camera className="w-4 h-4 text-[#C4A46A]" />
            <span>Explore Gallery ({photos.length} Photos)</span>
          </button>
        </div>

        {/* Hero Bottom Content */}
        <div className="absolute bottom-8 left-0 right-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              {/* Unboxed Metadata Line */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#E8E0D2] mb-3">
                <span className="font-semibold uppercase tracking-wider text-[#C4A46A]">
                  {destination.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-[#C4A46A]" />
                  <span>
                    {destination.city}, {destination.region}, {destination.countryName}
                  </span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-300 font-semibold flex items-center space-x-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{destination.verificationStatus}</span>
                </span>
              </div>

              {/* Destination Title in Serif */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-bold text-[#F7F5EF] tracking-tight leading-tight mb-4">
                {destination.name}
              </h1>

              {/* Short Intro */}
              <p className="text-sm sm:text-base text-[#F7F5EF]/90 font-light leading-relaxed mb-6">
                {destination.shortIntro}
              </p>

              {/* Key Metric Strip */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#F7F5EF]">
                <div className="flex items-center space-x-1 bg-[#183C32]/80 backdrop-blur-sm px-3 py-1.5 rounded border border-[#E8E0D2]/20">
                  <Star className="w-3.5 h-3.5 text-[#C4A46A] fill-[#C4A46A]" />
                  <span className="font-bold text-sm text-[#F7F5EF]">{destination.rating}</span>
                  <span className="text-[#E8E0D2]/70">({destination.reviewCount.toLocaleString()} reviews)</span>
                </div>

                <div className="flex items-center space-x-1.5 bg-[#183C32]/80 backdrop-blur-sm px-3 py-1.5 rounded border border-[#E8E0D2]/20">
                  <Ticket className="w-3.5 h-3.5 text-[#C4A46A]" />
                  <span>Entry:</span>
                  <span className="font-semibold text-[#F7F5EF]">
                    {destination.entryFeeUSD === 0 ? 'Free' : formatCurrency(destination.entryFeeUSD, selectedCurrency, { USD: 1.0, [selectedCurrency]: currencyRate })}
                  </span>
                </div>

                <div className="flex items-center space-x-1.5 bg-[#183C32]/80 backdrop-blur-sm px-3 py-1.5 rounded border border-[#E8E0D2]/20">
                  <Clock className="w-3.5 h-3.5 text-[#C4A46A]" />
                  <span>Visit: ~{destination.visitDurationHours} hrs</span>
                </div>

                <div className="flex items-center space-x-1.5 bg-[#183C32]/80 backdrop-blur-sm px-3 py-1.5 rounded border border-[#E8E0D2]/20">
                  <Compass className="w-3.5 h-3.5 text-[#C4A46A]" />
                  <span>{distanceFromHome.toLocaleString()} km from your home</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Sticky Luxury Navigation Anchor Strip */}
      <div className="sticky top-16 z-30 bg-[#FFFFFF] border-b border-[#E8E0D2] shadow-sm overflow-x-auto scrollbar-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center space-x-1 py-2 text-xs font-medium">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'gallery', label: `Gallery (${photos.length})` },
            { id: 'location', label: 'Location & Map' },
            { id: 'visitor', label: 'Visitor Guide' },
            { id: 'crowds', label: 'Crowds & Seasons' },
            { id: 'things-to-do', label: 'Things to Do' },
            { id: 'travel', label: 'From Your Home' },
            { id: 'hotels', label: `Hotels (${nearbyHotels.length})` },
            { id: 'food', label: `Food & Dining (${countryFoods.length})` },
            { id: 'rentals', label: `Rentals (${nearbyRentals.length})` },
            { id: 'safety', label: 'Safety & Scams' },
            { id: 'budget', label: 'Estimated Expenses' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                document.getElementById(`section-${tab.id}`)?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`px-3 py-1.5 rounded-md whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#183C32] text-[#F7F5EF] font-semibold'
                  : 'text-[#262824] hover:text-[#183C32] hover:bg-[#F7F5EF]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Main Body Content Sections */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
        {/* SECTION A: Overview */}
        <section id="section-overview" className="scroll-mt-32 space-y-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#C4A46A] block mb-1">
              Section A · Heritage & Significance
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#183C32]">
              Destination Overview
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Narrative */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E8E0D2] shadow-sm space-y-6">
                <div>
                  <h3 className="text-lg font-serif font-bold text-[#183C32] mb-2">
                    About {destination.name}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#262824]/90 font-light">
                    {destination.description}
                  </p>
                </div>

                <div className="border-t border-[#E8E0D2] pt-6">
                  <h3 className="text-lg font-serif font-bold text-[#183C32] mb-2">
                    Historical Significance
                  </h3>
                  <p className="text-sm leading-relaxed text-[#262824]/90 font-light">
                    {enriched.historySignificance}
                  </p>
                </div>

                <div className="border-t border-[#E8E0D2] pt-6">
                  <h3 className="text-lg font-serif font-bold text-[#183C32] mb-2">
                    Cultural Importance
                  </h3>
                  <p className="text-sm leading-relaxed text-[#262824]/90 font-light">
                    {enriched.culturalImportance}
                  </p>
                </div>
              </div>
            </div>

            {/* Sidebar Highlights */}
            <div className="space-y-6">
              <div className="bg-[#183C32] text-[#F7F5EF] rounded-2xl p-6 shadow-sm border border-[#C4A46A]/30 space-y-4">
                <div className="flex items-center space-x-2 text-[#C4A46A]">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-xs font-semibold uppercase tracking-wider">Why Visit</span>
                </div>
                <h3 className="text-xl font-serif font-bold">Unforgettable Experiences</h3>
                <p className="text-xs leading-relaxed text-[#E8E0D2]/90">
                  {destination.whyVisit}
                </p>

                <div className="border-t border-[#E8E0D2]/20 pt-4 space-y-2">
                  <span className="text-xs font-medium text-[#C4A46A] block">Unique Highlights:</span>
                  <ul className="space-y-1.5">
                    {destination.uniqueHighlights.map((hl, idx) => (
                      <li key={idx} className="text-xs text-[#F7F5EF] flex items-start space-x-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#C4A46A] shrink-0 mt-0.5" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Direct Booking / Assistance Callout */}
              <div className="bg-white rounded-2xl p-6 border border-[#E8E0D2] shadow-sm space-y-4 text-xs">
                <span className="font-semibold text-[#183C32] block text-sm">Need Personalized Guidance?</span>
                <p className="text-[#262824]/80">
                  Wander AI can craft a custom daily itinerary including {destination.name}, nearby restaurants, and transit options from your doorstep.
                </p>
                <button
                  onClick={onOpenWanderAI}
                  className="w-full py-2.5 rounded-lg bg-[#C4A46A] hover:bg-[#b09057] text-[#183C32] font-bold text-center transition-colors shadow-sm"
                >
                  Ask Wander AI
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION B: Photograph Gallery (10-15 Verified Photos) */}
        <section id="section-gallery" className="scroll-mt-32 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#C4A46A] block mb-1">
                Verified Visual Catalog · 10+ Curated Photographs
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#183C32]">
                Architectural & Landscape Gallery
              </h2>
            </div>
            <button
              onClick={() => handleOpenPhoto(0)}
              className="inline-flex items-center space-x-2 text-xs font-semibold text-[#183C32] bg-white border border-[#E8E0D2] px-4 py-2 rounded-lg hover:bg-[#F7F5EF] transition-colors"
            >
              <Maximize2 className="w-4 h-4 text-[#C4A46A]" />
              <span>Full-Screen Lightbox View</span>
            </button>
          </div>

          {/* Categorized Image Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {photos.map((photo, index) => (
              <div
                key={photo.id}
                onClick={() => handleOpenPhoto(index)}
                className="group relative h-56 rounded-xl overflow-hidden bg-[#262824] cursor-pointer shadow-sm border border-[#E8E0D2]"
              >
                <img
                  src={photo.url}
                  alt={photo.caption}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#183C32]/90 via-[#183C32]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-end">
                  <span className="text-[10px] font-semibold text-[#C4A46A] uppercase tracking-wider">
                    {photo.category}
                  </span>
                  <p className="text-xs text-[#F7F5EF] line-clamp-2 mt-0.5">
                    {photo.caption}
                  </p>
                  <span className="text-[9px] text-[#E8E0D2]/70 mt-1">
                    Photo: {photo.photographer}
                  </span>
                </div>
                <div className="absolute top-2 right-2 p-1.5 rounded-full bg-[#183C32]/70 text-[#F7F5EF] opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="w-3.5 h-3.5 text-[#C4A46A]" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION C: Exact Location & Interactive Map */}
        <section id="section-location" className="scroll-mt-32 space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#C4A46A] block mb-1">
              Section B · Verified Geographic Coordinates
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#183C32]">
              Exact Location & Landmarks
            </h2>
          </div>

          <div className="bg-white rounded-2xl border border-[#E8E0D2] overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-3">
            {/* Location Data Column */}
            <div className="p-6 sm:p-8 space-y-4 lg:border-r border-[#E8E0D2]">
              <div>
                <span className="text-xs uppercase font-medium text-[#262824]/60 block">Full Physical Address</span>
                <p className="text-sm font-semibold text-[#183C32] mt-1 leading-snug">
                  {destination.address}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-[#E8E0D2] pt-4 text-xs">
                <div>
                  <span className="text-[11px] text-[#262824]/60 uppercase block">Country</span>
                  <span className="font-semibold text-[#183C32]">{destination.countryName}</span>
                </div>
                <div>
                  <span className="text-[11px] text-[#262824]/60 uppercase block">Province / Region</span>
                  <span className="font-semibold text-[#183C32]">{destination.region}</span>
                </div>
                <div>
                  <span className="text-[11px] text-[#262824]/60 uppercase block">City / District</span>
                  <span className="font-semibold text-[#183C32]">{destination.city}</span>
                </div>
                <div>
                  <span className="text-[11px] text-[#262824]/60 uppercase block">GPS Coordinates</span>
                  <span className="font-mono text-xs text-[#183C32]">
                    {destination.lat.toFixed(4)}, {destination.lng.toFixed(4)}
                  </span>
                </div>
              </div>

              <div className="border-t border-[#E8E0D2] pt-4 space-y-3">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${destination.lat},${destination.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg bg-[#183C32] text-[#F7F5EF] text-xs font-semibold hover:bg-[#225244] transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5 text-[#C4A46A]" />
                  <span>Open in Google Maps Navigation</span>
                  <ExternalLink className="w-3 h-3 text-[#E8E0D2]/70" />
                </a>

                {destination.officialWebsite && (
                  <a
                    href={destination.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center space-x-2 px-4 py-2 rounded-lg bg-white border border-[#E8E0D2] text-[#262824] hover:text-[#183C32] text-xs font-medium hover:bg-[#F7F5EF] transition-colors"
                  >
                    <span>Visit Official Heritage Website</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>

            {/* Visual Map Representation */}
            <div className="lg:col-span-2 relative min-h-[300px] bg-[#E8E0D2]/30 flex flex-col items-center justify-center p-6 text-center">
              <iframe
                title={`Map of ${destination.name}`}
                width="100%"
                height="100%"
                className="absolute inset-0 border-0 rounded-r-2xl"
                loading="lazy"
                src={`https://maps.google.com/maps?q=${destination.lat},${destination.lng}&z=14&output=embed`}
              ></iframe>
            </div>
          </div>
        </section>

        {/* SECTION D: Visitor Information & Regulations */}
        <section id="section-visitor" className="scroll-mt-32 space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#C4A46A] block mb-1">
              Section C · Essential Visitor Guidance
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#183C32]">
              Visitor Information, Hours & Pricing
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Opening Hours */}
            <div className="bg-white p-5 rounded-xl border border-[#E8E0D2] shadow-sm space-y-2">
              <div className="flex items-center space-x-2 text-[#C4A46A]">
                <Clock className="w-4 h-4" />
                <span className="text-xs uppercase font-semibold">Opening Hours</span>
              </div>
              <p className="text-sm font-semibold text-[#183C32]">{destination.openingHours}</p>
              <p className="text-xs text-[#262824]/70">Best entry time: {destination.bestVisitingTime}</p>
            </div>

            {/* Entry Ticket Fee */}
            <div className="bg-white p-5 rounded-xl border border-[#E8E0D2] shadow-sm space-y-2">
              <div className="flex items-center space-x-2 text-[#C4A46A]">
                <Ticket className="w-4 h-4" />
                <span className="text-xs uppercase font-semibold">Ticket Admission</span>
              </div>
              <p className="text-lg font-serif font-bold text-[#183C32]">
                {destination.entryFeeUSD === 0 ? 'Free Admission' : formatCurrency(destination.entryFeeUSD, selectedCurrency, { USD: 1.0, [selectedCurrency]: currencyRate })}
              </p>
              <p className="text-xs text-[#262824]/70">{destination.entryFeeLocalText}</p>
            </div>

            {/* Duration & Accessibility */}
            <div className="bg-white p-5 rounded-xl border border-[#E8E0D2] shadow-sm space-y-2">
              <div className="flex items-center space-x-2 text-[#C4A46A]">
                <Clock className="w-4 h-4" />
                <span className="text-xs uppercase font-semibold">Recommended Duration</span>
              </div>
              <p className="text-sm font-semibold text-[#183C32]">~{destination.visitDurationHours} Hours</p>
              <p className="text-xs text-[#262824]/70">{destination.accessibility}</p>
            </div>

            {/* Photography Rules */}
            <div className="bg-white p-5 rounded-xl border border-[#E8E0D2] shadow-sm space-y-2">
              <div className="flex items-center space-x-2 text-[#C4A46A]">
                <Camera className="w-4 h-4" />
                <span className="text-xs uppercase font-semibold">Photography</span>
              </div>
              <p className="text-sm font-semibold text-[#183C32]">
                {destination.photographyAllowed ? 'Permitted with Guidelines' : 'Restricted'}
              </p>
              <p className="text-xs text-[#262824]/70">{destination.photographyNotes}</p>
            </div>
          </div>

          {/* Facilities & Rules */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 sm:p-8 rounded-2xl border border-[#E8E0D2]">
            <div>
              <h3 className="font-serif font-bold text-[#183C32] text-base mb-3">
                Visitor Facilities & Amenities
              </h3>
              <ul className="space-y-2">
                {enriched.visitorFacilities.map((fac, idx) => (
                  <li key={idx} className="text-xs text-[#262824] flex items-start space-x-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{fac}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-serif font-bold text-[#183C32] text-base mb-3">
                Local Rules & Etiquette
              </h3>
              <ul className="space-y-2">
                {enriched.localRules.map((rule, idx) => (
                  <li key={idx} className="text-xs text-[#262824] flex items-start space-x-2">
                    <Info className="w-3.5 h-3.5 text-[#C4A46A] shrink-0 mt-0.5" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* SECTION E: Popularity & Crowd Analytics */}
        <section id="section-crowds" className="scroll-mt-32 space-y-6">
          <CrowdPopularityChart
            monthlyData={enriched.crowdMonthly}
            leastCrowdedPeriod={enriched.leastCrowdedPeriod}
            bestTimesOfDay={enriched.bestTimesOfDay}
          />
        </section>

        {/* SECTION F: Things to Do */}
        <section id="section-things-to-do" className="scroll-mt-32 space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#C4A46A] block mb-1">
              Section D · Curated Activities & Experiences
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#183C32]">
              Things to Do Around {destination.name}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Main Activities */}
            <div className="bg-white rounded-xl p-5 border border-[#E8E0D2] shadow-sm space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#183C32] block border-b border-[#E8E0D2] pb-2">
                Core Activities
              </span>
              <ul className="space-y-2">
                {enriched.thingsToDo.mainActivities.map((act, idx) => (
                  <li key={idx} className="text-xs text-[#262824] flex items-start space-x-2">
                    <ChevronRight className="w-3.5 h-3.5 text-[#C4A46A] shrink-0 mt-0.5" />
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Photography & Viewpoints */}
            <div className="bg-white rounded-xl p-5 border border-[#E8E0D2] shadow-sm space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#183C32] block border-b border-[#E8E0D2] pb-2">
                Photography Locations
              </span>
              <ul className="space-y-2">
                {enriched.thingsToDo.photoSpots.map((spot, idx) => (
                  <li key={idx} className="text-xs text-[#262824] flex items-start space-x-2">
                    <Camera className="w-3.5 h-3.5 text-[#C4A46A] shrink-0 mt-0.5" />
                    <span>{spot}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cultural & Food Experiences */}
            <div className="bg-white rounded-xl p-5 border border-[#E8E0D2] shadow-sm space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#183C32] block border-b border-[#E8E0D2] pb-2">
                Cultural Experiences
              </span>
              <ul className="space-y-2">
                {enriched.thingsToDo.culturalExperiences.map((exp, idx) => (
                  <li key={idx} className="text-xs text-[#262824] flex items-start space-x-2">
                    <Heart className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                    <span>{exp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* SECTION G: How to Reach from Your Home */}
        <section id="section-travel" className="scroll-mt-32 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#C4A46A] block mb-1">
                Section E · Multimodal Journey Engine
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#183C32]">
                Travel From Your Home ({userPreferences.homeCity})
              </h2>
            </div>
            <button
              onClick={() => onLaunchJourneyCalculator(destination)}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-[#183C32] text-[#F7F5EF] text-xs font-semibold hover:bg-[#225244] transition-colors"
            >
              <Compass className="w-3.5 h-3.5 text-[#C4A46A]" />
              <span>Full Route Breakdown</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-[#E8E0D2] p-6 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between text-xs text-[#262824] border-b border-[#E8E0D2] pb-4 gap-2">
              <div>
                <span className="text-[#262824]/60 block uppercase text-[10px]">Distance From Home</span>
                <span className="text-base font-serif font-bold text-[#183C32]">
                  {distanceFromHome.toLocaleString()} km
                </span>
              </div>
              <div>
                <span className="text-[#262824]/60 block uppercase text-[10px]">Nearest Airport</span>
                <span className="font-semibold text-[#183C32]">
                  {enriched.nearestAirport.name} ({enriched.nearestAirport.distanceKm} km)
                </span>
              </div>
              <div>
                <span className="text-[#262824]/60 block uppercase text-[10px]">Nearest Railway Station</span>
                <span className="font-semibold text-[#183C32]">
                  {enriched.nearestStation.name} ({enriched.nearestStation.distanceKm} km)
                </span>
              </div>
            </div>

            {/* Multimodal Transport Options Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {transportOptions.slice(0, 3).map((opt) => (
                <div
                  key={opt.id}
                  className="p-4 rounded-xl border border-[#E8E0D2] bg-[#F7F5EF] flex flex-col justify-between hover:border-[#C4A46A] transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center space-x-1.5 text-xs font-bold uppercase text-[#183C32]">
                        {opt.type === 'flight' && <Plane className="w-3.5 h-3.5 text-[#C4A46A]" />}
                        {opt.type === 'train' && <Train className="w-3.5 h-3.5 text-[#C4A46A]" />}
                        {opt.type === 'bus' && <Bus className="w-3.5 h-3.5 text-[#C4A46A]" />}
                        {opt.type === 'car' && <Car className="w-3.5 h-3.5 text-[#C4A46A]" />}
                        {opt.type === 'bike' && <Bike className="w-3.5 h-3.5 text-[#C4A46A]" />}
                        <span>{opt.name}</span>
                      </span>
                      <span className="text-xs font-mono font-bold text-[#183C32]">
                        {formatCurrency(opt.estimatedCostUSD, selectedCurrency, { USD: 1.0, [selectedCurrency]: currencyRate })}
                      </span>
                    </div>
                    <p className="text-xs text-[#262824]/80">{opt.bookingNote}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E8E0D2] flex items-center justify-between text-[11px] text-[#262824]/70">
                    <span>Duration: {opt.durationFormatted}</span>
                    <button
                      onClick={() => onOpenTripBudget(destination, opt)}
                      className="text-[#183C32] hover:text-[#C4A46A] font-semibold"
                    >
                      Add to Trip Plan →
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Affordable Transport Tip */}
            <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <strong>Smart Budget Tip:</strong> {enriched.affordableTransportTip}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION H: Nearby Hotels & Accommodations */}
        <section id="section-hotels" className="scroll-mt-32 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#C4A46A] block mb-1">
                Section F · Verified Stays
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#183C32]">
                Recommended Hotels & Boutique Lodgings
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {nearbyHotels.slice(0, 3).map((hotel) => (
              <div
                key={hotel.id}
                className="bg-white rounded-xl overflow-hidden border border-[#E8E0D2] shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="relative h-48 w-full bg-[#262824]">
                    <img src={hotel.image} alt={hotel.name} className="w-full h-full object-cover" />
                    <span className="absolute top-3 left-3 bg-[#183C32]/90 backdrop-blur-sm text-[#F7F5EF] text-[10px] uppercase font-semibold px-2 py-0.5 rounded">
                      {hotel.category} · {hotel.stars}★
                    </span>
                  </div>

                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif font-bold text-[#183C32] text-base leading-tight">
                        {hotel.name}
                      </h3>
                      <span className="text-xs font-bold text-[#183C32] flex items-center space-x-1">
                        <Star className="w-3.5 h-3.5 text-[#C4A46A] fill-[#C4A46A]" />
                        <span>{hotel.rating}</span>
                      </span>
                    </div>

                    <p className="text-xs text-[#262824]/70 flex items-center space-x-1">
                      <MapPin className="w-3 h-3 text-[#C4A46A] shrink-0" />
                      <span>{hotel.distanceFromAttractionKm} km from {destination.name}</span>
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {hotel.amenities.slice(0, 3).map((amenity, idx) => (
                        <span key={idx} className="text-[10px] bg-[#F7F5EF] text-[#262824] px-2 py-0.5 rounded border border-[#E8E0D2]">
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0 border-t border-[#E8E0D2] mt-4 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-[#262824]/60 uppercase block">Nightly Rate</span>
                    <span className="text-sm font-serif font-bold text-[#183C32]">
                      {formatCurrency(hotel.pricePerNightUSD, selectedCurrency, { USD: 1.0, [selectedCurrency]: currencyRate })}
                    </span>
                    <span className="text-[10px] text-[#262824]/60"> / night</span>
                  </div>

                  <a
                    href={hotel.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-[#183C32] text-[#F7F5EF] text-xs font-semibold hover:bg-[#225244] transition-colors"
                  >
                    <span>Reserve</span>
                    <ExternalLink className="w-3 h-3 text-[#E8E0D2]/70" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION I: Authentic Local Food & Cuisine */}
        <section id="section-food" className="scroll-mt-32 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#C4A46A] block mb-1">
                Section G · Gastronomic Heritage
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#183C32]">
                Authentic Cuisine & Famous Dishes
              </h2>
            </div>

            {/* Dietary filter */}
            <div className="flex items-center space-x-1 bg-white p-1 rounded-lg border border-[#E8E0D2] text-xs">
              {(['all', 'Vegetarian', 'Vegan', 'Seafood'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setFoodDietaryFilter(filter)}
                  className={`px-3 py-1 rounded-md transition-colors ${
                    foodDietaryFilter === filter
                      ? 'bg-[#183C32] text-[#F7F5EF] font-semibold'
                      : 'text-[#262824] hover:bg-[#F7F5EF]'
                  }`}
                >
                  {filter === 'all' ? 'All Dishes' : filter}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {countryFoods.slice(0, 3).map((food) => (
              <div
                key={food.id}
                className="bg-white rounded-xl overflow-hidden border border-[#E8E0D2] shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 w-full bg-[#262824]">
                    <img src={food.image} alt={food.name} className="w-full h-full object-cover" />
                    <span className="absolute top-3 left-3 bg-[#183C32]/90 backdrop-blur-sm text-[#F7F5EF] text-[10px] uppercase font-semibold px-2 py-0.5 rounded">
                      {food.dietary} · {food.type}
                    </span>
                  </div>

                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif font-bold text-[#183C32] text-base">{food.name}</h3>
                      <span className="text-xs font-mono font-bold text-[#183C32]">
                        ~{formatCurrency(food.approxPriceUSD, selectedCurrency, { USD: 1.0, [selectedCurrency]: currencyRate })}
                      </span>
                    </div>

                    <p className="text-xs text-[#262824]/80 leading-relaxed font-light">
                      {food.description}
                    </p>

                    <div className="pt-2 text-xs text-[#262824]/70">
                      <strong className="text-[#183C32]">Where to try:</strong> {food.whereToTry}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION J: Vehicle Rentals (Bikes, Scooters, Cars) */}
        <section id="section-rentals" className="scroll-mt-32 space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#C4A46A] block mb-1">
              Section H · Self-Drive & Bike Freedom
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#183C32]">
              Vehicle Rentals & Scooters
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {nearbyRentals.slice(0, 3).map((rental) => (
              <div
                key={rental.id}
                className="bg-white rounded-xl p-5 border border-[#E8E0D2] shadow-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="h-40 rounded-lg overflow-hidden bg-[#262824]">
                    <img src={rental.image} alt={rental.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold uppercase text-[#C4A46A] tracking-wider">
                      {rental.category}
                    </span>
                    <h3 className="font-serif font-bold text-[#183C32] text-base">{rental.name}</h3>
                    <p className="text-xs text-[#262824]/70">Provider: {rental.providerName}</p>
                  </div>

                  <div className="space-y-1 text-xs text-[#262824]/80 border-t border-[#E8E0D2] pt-2">
                    <div className="flex justify-between">
                      <span>Fuel Policy:</span>
                      <span className="font-semibold text-[#183C32]">{rental.fuelPolicy}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Security Deposit:</span>
                      <span className="font-semibold text-[#183C32]">
                        {formatCurrency(rental.depositUSD, selectedCurrency, { USD: 1.0, [selectedCurrency]: currencyRate })}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Licence:</span>
                      <span className="font-semibold text-[#183C32]">
                        {rental.idpRequired ? 'IDP Required' : 'National Driving Licence OK'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#E8E0D2] pt-3 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-serif font-bold text-[#183C32]">
                      {formatCurrency(rental.dailyRateUSD, selectedCurrency, { USD: 1.0, [selectedCurrency]: currencyRate })}
                    </span>
                    <span className="text-[10px] text-[#262824]/60"> / day</span>
                  </div>
                  <a
                    href={`tel:${rental.contactPhone}`}
                    className="px-3 py-1.5 rounded-lg bg-[#183C32] text-[#F7F5EF] text-xs font-semibold hover:bg-[#225244] transition-colors"
                  >
                    Contact Provider
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION K: Safety Precautions & Scam Avoidance */}
        <section id="section-safety" className="scroll-mt-32 space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-700 block mb-1">
              Section I · Traveler Protection
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#183C32]">
              Safety Precautions & Scam Warnings
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-6 border border-[#E8E0D2] shadow-sm space-y-3">
              <div className="flex items-center space-x-2 text-[#183C32] font-serif font-semibold text-base">
                <ShieldAlert className="w-5 h-5 text-amber-600" />
                <span>Verified Precautions for {destination.name}</span>
              </div>
              <ul className="space-y-2">
                {destination.safetyPrecautions.map((safe, idx) => (
                  <li key={idx} className="text-xs text-[#262824] flex items-start space-x-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{safe}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-xl p-6 border border-[#E8E0D2] shadow-sm space-y-3">
              <div className="flex items-center space-x-2 text-[#183C32] font-serif font-semibold text-base">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                <span>Common Tourist Scams to Avoid</span>
              </div>
              <ul className="space-y-2 text-xs text-[#262824]">
                <li className="flex items-start space-x-2">
                  <span className="text-rose-600 font-bold">•</span>
                  <span><strong>The "Temple is Closed" Taxis:</strong> Drivers claiming monuments are closed today to divert you to commission-paying souvenir emporiums. Always verify at the main ticket gate.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-rose-600 font-bold">•</span>
                  <span><strong>Unofficial Touts:</strong> Unlicensed "guides" demanding excessive tips for unwanted walking tours. Insist on government ASI/national guide credentials.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-rose-600 font-bold">•</span>
                  <span><strong>Unmetered Transit:</strong> Always demand the taxi meter or agree on the fixed fare in advance before stepping into vehicles.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* SECTION L: Complete Estimated Expenses */}
        <section id="section-budget" className="scroll-mt-32 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#C4A46A] block mb-1">
                Section J · Transparent Cost Breakdown
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#183C32]">
                Complete Estimated Trip Expenses
              </h2>
            </div>
            <button
              onClick={() => onOpenTripBudget(destination)}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-[#C4A46A] text-[#183C32] hover:bg-[#b09057] text-xs font-bold transition-colors shadow-sm"
            >
              <DollarSign className="w-3.5 h-3.5" />
              <span>Customize 5-Day Budget</span>
            </button>
          </div>

          <div className="bg-[#183C32] text-[#F7F5EF] rounded-2xl p-6 sm:p-8 border border-[#C4A46A]/40 shadow-sm space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-b border-[#E8E0D2]/20 pb-6">
              <div>
                <span className="text-xs text-[#E8E0D2]/70 uppercase block">Transport (Roundtrip)</span>
                <span className="text-lg font-serif font-bold text-[#F7F5EF]">
                  {formatCurrency(transportOptions[0]?.estimatedCostUSD * 2 || 240, selectedCurrency, { USD: 1.0, [selectedCurrency]: currencyRate })}
                </span>
              </div>
              <div>
                <span className="text-xs text-[#E8E0D2]/70 uppercase block">Lodging (3 Nights)</span>
                <span className="text-lg font-serif font-bold text-[#F7F5EF]">
                  {formatCurrency((nearbyHotels[0]?.pricePerNightUSD || 65) * 3, selectedCurrency, { USD: 1.0, [selectedCurrency]: currencyRate })}
                </span>
              </div>
              <div>
                <span className="text-xs text-[#E8E0D2]/70 uppercase block">Meals & Dining (3 Days)</span>
                <span className="text-lg font-serif font-bold text-[#F7F5EF]">
                  {formatCurrency(90, selectedCurrency, { USD: 1.0, [selectedCurrency]: currencyRate })}
                </span>
              </div>
              <div>
                <span className="text-xs text-[#E8E0D2]/70 uppercase block">Tickets & Local Transit</span>
                <span className="text-lg font-serif font-bold text-[#C4A46A]">
                  {formatCurrency((destination.entryFeeUSD || 15) + 30, selectedCurrency, { USD: 1.0, [selectedCurrency]: currencyRate })}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-[#E8E0D2] gap-4">
              <p className="max-w-xl">
                Estimates include roundtrip transit from {userPreferences.homeCity}, standard boutique lodging, authentic meals, entry admission, and emergency contingency buffers.
              </p>
              <div className="text-right shrink-0">
                <span className="text-xs text-[#E8E0D2]/70 block">Estimated 3-Day Journey Total</span>
                <span className="text-2xl font-serif font-bold text-[#C4A46A]">
                  {formatCurrency((transportOptions[0]?.estimatedCostUSD * 2 || 240) + (nearbyHotels[0]?.pricePerNightUSD || 65) * 3 + 90 + destination.entryFeeUSD + 30, selectedCurrency, { USD: 1.0, [selectedCurrency]: currencyRate })}
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Lightbox Modal */}
      <PhotoLightbox
        photos={photos}
        initialIndex={lightboxInitialIndex}
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        destinationName={destination.name}
      />
    </div>
  );
};
