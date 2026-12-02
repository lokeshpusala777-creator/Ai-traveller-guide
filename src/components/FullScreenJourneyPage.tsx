import React, { useState, useMemo } from 'react';
import { Destination } from '../types/travel';
import {
  calculateDistanceKm,
  calculateTransportOptions,
  identifySmartChoices,
  TransportOption,
  formatCurrency,
  CURRENCY_SYMBOLS,
} from '../utils/travelCalculator';
import {
  X,
  ArrowLeft,
  MapPin,
  Plane,
  Train,
  Bus,
  Car,
  Compass,
  ArrowRight,
  Sparkles,
  Clock,
  ShieldCheck,
  Award,
  Leaf,
  Info,
  RefreshCw,
  Calendar,
  Users,
  DollarSign,
  Share2,
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Navigation,
  AlertTriangle,
  Luggage,
  Building,
  ExternalLink,
  Maximize2,
  Minimize2,
  CheckCircle2,
  SlidersHorizontal,
  HelpCircle,
  TrendingDown,
  Layers,
} from 'lucide-react';

interface FullScreenJourneyPageProps {
  destination: Destination;
  allDestinations?: Destination[];
  originCity: string;
  onClose: () => void;
  onSelectDestination?: (dest: Destination) => void;
  onOpenTripBudget: (destination: Destination, transportOption: TransportOption) => void;
  selectedCurrency: string;
  onCurrencyChange?: (curr: string) => void;
  currencyRate: number;
  initialTravellers?: number;
  initialDates?: string;
  initialTier?: 'budget' | 'standard' | 'luxury';
}

// Global departure cities coordinate & terminal lookup
const GLOBAL_CITY_TERMINALS: Record<
  string,
  {
    lat: number;
    lng: number;
    country: string;
    airportName: string;
    airportCode: string;
    stationName: string;
  }
> = {
  mumbai: {
    lat: 19.076,
    lng: 72.8777,
    country: 'India',
    airportName: "Chhatrapati Shivaji Maharaj Int'l Airport (BOM)",
    airportCode: 'BOM',
    stationName: 'Chhatrapati Shivaji Maharaj Terminus (CSMT)',
  },
  delhi: {
    lat: 28.6139,
    lng: 77.209,
    country: 'India',
    airportName: "Indira Gandhi Int'l Airport (DEL)",
    airportCode: 'DEL',
    stationName: 'New Delhi Railway Station (NDLS)',
  },
  'new delhi': {
    lat: 28.6139,
    lng: 77.209,
    country: 'India',
    airportName: "Indira Gandhi Int'l Airport (DEL)",
    airportCode: 'DEL',
    stationName: 'New Delhi Railway Station (NDLS)',
  },
  bengaluru: {
    lat: 12.9716,
    lng: 77.5946,
    country: 'India',
    airportName: "Kempegowda Int'l Airport (BLR)",
    airportCode: 'BLR',
    stationName: 'KSR Bengaluru City Railway Station',
  },
  london: {
    lat: 51.5074,
    lng: -0.1278,
    country: 'United Kingdom',
    airportName: 'London Heathrow Airport (LHR)',
    airportCode: 'LHR',
    stationName: "St Pancras Int'l Railway Station",
  },
  'new york': {
    lat: 40.7128,
    lng: -74.006,
    country: 'United States',
    airportName: "John F. Kennedy Int'l Airport (JFK)",
    airportCode: 'JFK',
    stationName: 'New York Penn Station',
  },
  tokyo: {
    lat: 35.6762,
    lng: 139.6503,
    country: 'Japan',
    airportName: 'Tokyo Haneda Airport (HND)',
    airportCode: 'HND',
    stationName: 'Tokyo Central Shinkansen Station',
  },
  paris: {
    lat: 48.8566,
    lng: 2.3522,
    country: 'France',
    airportName: 'Paris Charles de Gaulle (CDG)',
    airportCode: 'CDG',
    stationName: 'Gare de Lyon High-Speed Station',
  },
  sydney: {
    lat: -33.8688,
    lng: 151.2093,
    country: 'Australia',
    airportName: 'Sydney Kingsford Smith Airport (SYD)',
    airportCode: 'SYD',
    stationName: 'Sydney Central Railway Station',
  },
  dubai: {
    lat: 25.2048,
    lng: 55.2708,
    country: 'United Arab Emirates',
    airportName: "Dubai Int'l Airport (DXB)",
    airportCode: 'DXB',
    stationName: 'Union Metro Transit Terminal',
  },
  singapore: {
    lat: 1.3521,
    lng: 103.8198,
    country: 'Singapore',
    airportName: 'Singapore Changi Airport (SIN)',
    airportCode: 'SIN',
    stationName: 'Woodlands Train Checkpoint',
  },
  berlin: {
    lat: 52.52,
    lng: 13.405,
    country: 'Germany',
    airportName: 'Berlin Brandenburg Airport (BER)',
    airportCode: 'BER',
    stationName: 'Berlin Hauptbahnhof',
  },
  rome: {
    lat: 41.9028,
    lng: 12.4964,
    country: 'Italy',
    airportName: 'Rome Fiumicino Leonardo da Vinci Airport (FCO)',
    airportCode: 'FCO',
    stationName: 'Roma Termini High-Speed Station',
  },
  zurich: {
    lat: 47.3769,
    lng: 8.5417,
    country: 'Switzerland',
    airportName: 'Zurich Airport (ZRH)',
    airportCode: 'ZRH',
    stationName: 'Zurich Hauptbahnhof (HB)',
  },
  bangkok: {
    lat: 13.7563,
    lng: 100.5018,
    country: 'Thailand',
    airportName: 'Suvarnabhumi Airport (BKK)',
    airportCode: 'BKK',
    stationName: 'Krung Thep Aphiwat Central Terminal',
  },
  toronto: {
    lat: 43.6532,
    lng: -79.3832,
    country: 'Canada',
    airportName: "Toronto Pearson Int'l Airport (YYZ)",
    airportCode: 'YYZ',
    stationName: 'Union Station Toronto',
  },
};

export interface ProviderGroup {
  providerName: string;
  providerType: string;
  options: TransportOption[];
  minCostUSD: number;
  fastestHours: number;
  departureLocation: string;
  arrivalLocation: string;
}

export const FullScreenJourneyPage: React.FC<FullScreenJourneyPageProps> = ({
  destination,
  allDestinations = [],
  originCity,
  onClose,
  onSelectDestination,
  onOpenTripBudget,
  selectedCurrency,
  onCurrencyChange,
  currencyRate,
  initialTravellers = 2,
  initialDates = 'Oct 15 – Oct 22, 2026',
  initialTier = 'standard',
}) => {
  // State
  const [currentOrigin, setCurrentOrigin] = useState(originCity || 'New Delhi, India');
  const [currentDestination, setCurrentDestination] = useState<Destination>(destination);
  const [travelDates, setTravelDates] = useState(initialDates);
  const [returnDate, setReturnDate] = useState('Oct 22, 2026');
  const [numTravellers, setNumTravellers] = useState(initialTravellers);
  const [travelTier, setTravelTier] = useState<'budget' | 'standard' | 'luxury'>(initialTier);
  const [selectedOptionId, setSelectedOptionId] = useState<string>('flight-direct');
  const [isEditingSearch, setIsEditingSearch] = useState(false);
  const [isFullMapExpanded, setIsFullMapExpanded] = useState(false);
  const [recommendationFilter, setRecommendationFilter] = useState<
    'all' | 'cheapest' | 'fastest' | 'comfort' | 'family' | 'solo'
  >('all');
  const [viewGroupingMode, setViewGroupingMode] = useState<'provider' | 'flat'>('provider');
  const [isPriceCalcExplanationOpen, setIsPriceCalcExplanationOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'flight' | 'train' | 'bus' | 'car' | 'taxi' | 'bike'>('all');
  const [copiedLinkToast, setCopiedLinkToast] = useState(false);
  const [isSavedInItinerary, setIsSavedInItinerary] = useState(false);

  // Expandable Journey Details Accordions
  const [expandedRequirements, setExpandedRequirements] = useState(true);
  const [expandedBaggage, setExpandedBaggage] = useState(false);
  const [expandedAirportInfo, setExpandedAirportInfo] = useState(false);
  const [expandedSafety, setExpandedSafety] = useState(false);

  // Budget Calculator Modal View State
  const [isFullTripCostModalOpen, setIsFullTripCostModalOpen] = useState(false);
  const [tripCalcNumDays, setTripCalcNumDays] = useState(7);

  // Origin lookup
  const originLower = currentOrigin.toLowerCase();
  const matchedOriginKey = Object.keys(GLOBAL_CITY_TERMINALS).find((k) =>
    originLower.includes(k)
  );
  const originInfo = matchedOriginKey
    ? GLOBAL_CITY_TERMINALS[matchedOriginKey]
    : {
        lat: 28.6139,
        lng: 77.209,
        country: 'India',
        airportName: `${currentOrigin.split(',')[0]} Regional Airport`,
        airportCode: 'DEP',
        stationName: `${currentOrigin.split(',')[0]} Main Station`,
      };

  // Distance computation
  const distanceKm = useMemo(() => {
    return calculateDistanceKm(
      originInfo.lat,
      originInfo.lng,
      currentDestination.lat,
      currentDestination.lng
    );
  }, [originInfo, currentDestination]);

  const isCrossCountry = useMemo(() => {
    const originCountry = originInfo.country.toLowerCase();
    const destCountry = currentDestination.countryName.toLowerCase();
    return !originCountry.includes(destCountry) && !destCountry.includes(originCountry);
  }, [originInfo, currentDestination]);

  // Multimodal Transport Options Generation
  const rawTransportOptions = useMemo(() => {
    return calculateTransportOptions(
      distanceKm,
      isCrossCountry,
      currentOrigin,
      currentDestination.city,
      currentDestination.name
    );
  }, [distanceKm, isCrossCountry, currentOrigin, currentDestination]);

  // DEDUPLICATION: Filter out duplicate entries based on composite signature
  const deduplicatedTransportOptions = useMemo(() => {
    const seenSignatures = new Set<string>();
    const uniqueList: TransportOption[] = [];

    for (const opt of rawTransportOptions) {
      // Signature incorporates type, provider, name, price, and duration
      const signature = `${opt.type}_${opt.provider.trim().toLowerCase()}_${opt.name.trim().toLowerCase()}_${opt.estimatedCostUSD}_${opt.durationHours}`;
      if (!seenSignatures.has(signature)) {
        seenSignatures.add(signature);
        uniqueList.push(opt);
      }
    }
    return uniqueList;
  }, [rawTransportOptions]);

  // Smart choices computation with explicit, non-overlapping tags
  const smartChoices = useMemo(() => {
    return identifySmartChoices(deduplicatedTransportOptions);
  }, [deduplicatedTransportOptions]);

  // Filtered transport options by mode tab and recommendation filter
  const displayedTransportOptions = useMemo(() => {
    let filtered = deduplicatedTransportOptions;
    if (activeTab !== 'all') {
      filtered = filtered.filter((o) => o.type === activeTab);
    }
    if (recommendationFilter === 'cheapest') {
      filtered = [...filtered].sort((a, b) => a.estimatedCostUSD - b.estimatedCostUSD);
    } else if (recommendationFilter === 'fastest') {
      filtered = [...filtered].sort((a, b) => a.durationHours - b.durationHours);
    } else if (recommendationFilter === 'comfort') {
      filtered = [...filtered].sort((a, b) => {
        const order: Record<string, number> = { flight: 1, taxi: 2, train: 3, car: 4, bus: 5, bike: 6 };
        return (order[a.type] || 9) - (order[b.type] || 9);
      });
    } else if (recommendationFilter === 'family') {
      filtered = [...filtered].sort((a, b) => {
        const order: Record<string, number> = { car: 1, train: 2, taxi: 3, flight: 4, bus: 5, bike: 6 };
        return (order[a.type] || 9) - (order[b.type] || 9);
      });
    } else if (recommendationFilter === 'solo') {
      filtered = [...filtered].sort((a, b) => {
        const order: Record<string, number> = { train: 1, bus: 2, bike: 3, flight: 4, car: 5, taxi: 6 };
        return (order[a.type] || 9) - (order[b.type] || 9);
      });
    }
    return filtered;
  }, [deduplicatedTransportOptions, activeTab, recommendationFilter]);

  // GROUP BY PROVIDER: Clean structured grouping of options under each distinct carrier/operator
  const providerGroups = useMemo(() => {
    const groupMap = new Map<string, ProviderGroup>();

    for (const opt of displayedTransportOptions) {
      const providerKey = opt.provider || 'Verified Transport Fleet';
      if (!groupMap.has(providerKey)) {
        groupMap.set(providerKey, {
          providerName: providerKey,
          providerType: opt.type,
          options: [opt],
          minCostUSD: opt.estimatedCostUSD,
          fastestHours: opt.durationHours,
          departureLocation: opt.departureLocation,
          arrivalLocation: opt.arrivalLocation,
        });
      } else {
        const existing = groupMap.get(providerKey)!;
        existing.options.push(opt);
        existing.minCostUSD = Math.min(existing.minCostUSD, opt.estimatedCostUSD);
        existing.fastestHours = Math.min(existing.fastestHours, opt.durationHours);
      }
    }

    return Array.from(groupMap.values());
  }, [displayedTransportOptions]);

  // Selected Option fallback
  const selectedOption = useMemo(() => {
    return (
      deduplicatedTransportOptions.find((o) => o.id === selectedOptionId) ||
      displayedTransportOptions[0] ||
      deduplicatedTransportOptions[0]
    );
  }, [deduplicatedTransportOptions, displayedTransportOptions, selectedOptionId]);

  // Currency helper
  const renderPrice = (usd: number) => {
    return formatCurrency(usd, selectedCurrency);
  };

  // Group price calculation
  const selectedOneWayPerson = selectedOption.estimatedCostUSD;
  const selectedOneWayGroup = selectedOneWayPerson * numTravellers;
  const returnMultiplier = 1.85; // Advance roundtrip booking savings
  const selectedReturnPerson = Math.round(selectedOneWayPerson * returnMultiplier);
  const selectedReturnGroup = selectedReturnPerson * numTravellers;

  // Swap locations handler
  const handleSwapLocations = () => {
    const prevOrigin = currentOrigin;
    setCurrentOrigin(`${currentDestination.city}, ${currentDestination.countryName}`);
    const candidateDest = allDestinations.find(
      (d) =>
        prevOrigin.toLowerCase().includes(d.city.toLowerCase()) ||
        prevOrigin.toLowerCase().includes(d.countryName.toLowerCase())
    );
    if (candidateDest) {
      setCurrentDestination(candidateDest);
      if (onSelectDestination) onSelectDestination(candidateDest);
    }
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLinkToast(true);
    setTimeout(() => setCopiedLinkToast(false), 3000);
  };

  const handleToggleSave = () => {
    setIsSavedInItinerary((prev) => !prev);
  };

  // Total complete trip calculations
  const completeTripCalculations = useMemo(() => {
    const days = Math.max(1, tripCalcNumDays);
    const transportTotal = selectedReturnGroup;
    let hotelPerNight = travelTier === 'luxury' ? 320 : travelTier === 'budget' ? 35 : 95;
    const rooms = Math.ceil(numTravellers / 2);
    const lodgingTotal = hotelPerNight * rooms * days;
    let foodPerDay = travelTier === 'luxury' ? 95 : travelTier === 'budget' ? 18 : 45;
    const foodTotal = foodPerDay * numTravellers * days;
    const ticketsTotal = Math.round((currentDestination.entryFeeUSD || 20) * numTravellers);
    const localTransit = Math.round(15 * numTravellers * days);
    const insuranceAndVisa = Math.round(isCrossCountry ? 55 * numTravellers : 15 * numTravellers);
    const emergencyBuffer = Math.round((transportTotal + lodgingTotal + foodTotal) * 0.1);

    const grandTotalUSD =
      transportTotal +
      lodgingTotal +
      foodTotal +
      ticketsTotal +
      localTransit +
      insuranceAndVisa +
      emergencyBuffer;

    const perPersonUSD = Math.round(grandTotalUSD / Math.max(1, numTravellers));
    const dailyAveragePerPersonUSD = Math.round(perPersonUSD / days);

    return {
      days,
      transportTotal,
      lodgingTotal,
      foodTotal,
      ticketsTotal,
      localTransit,
      insuranceAndVisa,
      emergencyBuffer,
      grandTotalUSD,
      perPersonUSD,
      dailyAveragePerPersonUSD,
    };
  }, [
    tripCalcNumDays,
    selectedReturnGroup,
    travelTier,
    numTravellers,
    currentDestination,
    isCrossCountry,
  ]);

  // Helper for recommendation badge rendering with zero neon
  const renderRecommendationBadge = (tag?: string) => {
    if (!tag) return null;
    let badgeClasses = 'bg-[#183C32] text-[#C4A46A] border border-[#C4A46A]/40';
    let icon = <Award className="w-3 h-3 text-[#C4A46A]" />;

    if (tag === 'CHEAPEST') {
      badgeClasses = 'bg-[#183C32] text-[#F7F5EF] border border-[#C4A46A]/30';
      icon = <TrendingDown className="w-3 h-3 text-[#C4A46A]" />;
    } else if (tag === 'FASTEST') {
      badgeClasses = 'bg-[#C4A46A] text-[#183C32] border border-[#ad8f55]';
      icon = <Clock className="w-3 h-3 text-[#183C32]" />;
    } else if (tag === 'BEST VALUE') {
      badgeClasses = 'bg-[#E8E0D2] text-[#183C32] border border-[#d5cbb9]';
      icon = <Sparkles className="w-3 h-3 text-[#183C32]" />;
    } else if (tag === 'MOST COMFORTABLE') {
      badgeClasses = 'bg-[#183C32] text-[#E8E0D2] border border-[#C4A46A]/30';
      icon = <Award className="w-3 h-3 text-[#C4A46A]" />;
    } else if (tag === 'BEST FOR FAMILIES') {
      badgeClasses = 'bg-[#F7F5EF] text-[#183C32] border border-[#E8E0D2]';
      icon = <Users className="w-3 h-3 text-[#183C32]" />;
    } else if (tag === 'BEST FOR SOLO TRAVELLERS') {
      badgeClasses = 'bg-[#F7F5EF] text-[#183C32] border border-[#E8E0D2]';
      icon = <Compass className="w-3 h-3 text-[#183C32]" />;
    }

    return (
      <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${badgeClasses}`}>
        {icon}
        <span>★ {tag}</span>
      </span>
    );
  };

  const getTransportIcon = (type: string) => {
    switch (type) {
      case 'flight':
        return <Plane className="w-5 h-5 text-[#183C32]" />;
      case 'train':
        return <Train className="w-5 h-5 text-[#183C32]" />;
      case 'bus':
        return <Bus className="w-5 h-5 text-[#183C32]" />;
      case 'car':
        return <Car className="w-5 h-5 text-[#183C32]" />;
      case 'taxi':
        return <Navigation className="w-5 h-5 text-[#183C32]" />;
      default:
        return <Compass className="w-5 h-5 text-[#183C32]" />;
    }
  };

  return (
    <div className="min-h-screen min-h-[100dvh] w-full bg-[#F7F5EF] text-[#262824] flex flex-col font-sans selection:bg-[#C4A46A]/30 selection:text-[#183C32]">
      {/* 1. TOP STICKY LUXURY APP BAR */}
      <header className="sticky top-0 z-40 bg-[#FFFFFF] border-b border-[#E8E0D2] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Back & Breadcrumb */}
          <div className="flex items-center space-x-3 min-w-0">
            <button
              onClick={onClose}
              className="p-2 -ml-2 rounded-full hover:bg-[#F7F5EF] text-[#183C32] transition flex items-center justify-center cursor-pointer"
              title="Return to exploration"
              aria-label="Return to exploration"
            >
              <ArrowLeft className="w-5 h-5 text-[#183C32]" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center space-x-2 text-xs truncate">
              <span className="font-serif font-bold text-[#183C32] text-sm tracking-tight hidden sm:inline">
                WanderGuide
              </span>
              <span className="text-[#C4A46A] hidden sm:inline">/</span>
              <span className="text-[#262824]/70 hidden md:inline">Doorstep Journey Engine 2.0</span>
              <span className="text-[#C4A46A] hidden md:inline">/</span>
              <span className="font-semibold text-[#183C32] truncate">
                {currentOrigin.split(',')[0]} ➔ {currentDestination.name}
              </span>
            </nav>
          </div>

          {/* Quick Actions (Currency, Save, Share, CTA) */}
          <div className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
            {/* Global Currency Selector */}
            {onCurrencyChange && (
              <div className="relative">
                <select
                  value={selectedCurrency}
                  onChange={(e) => onCurrencyChange(e.target.value)}
                  className="bg-[#F7F5EF] text-xs font-semibold text-[#183C32] border border-[#E8E0D2] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#C4A46A] cursor-pointer"
                  aria-label="Select currency"
                >
                  {Object.keys(CURRENCY_SYMBOLS).map((curr) => (
                    <option key={curr} value={curr}>
                      {CURRENCY_SYMBOLS[curr]} {curr}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              onClick={handleToggleSave}
              className={`p-2 rounded-lg border text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer ${
                isSavedInItinerary
                  ? 'bg-[#183C32] text-[#F7F5EF] border-[#183C32]'
                  : 'bg-white hover:bg-[#F7F5EF] text-[#183C32] border-[#E8E0D2]'
              }`}
              title="Save journey route"
            >
              <Bookmark className={`w-4 h-4 ${isSavedInItinerary ? 'fill-[#C4A46A] text-[#C4A46A]' : ''}`} />
              <span className="hidden md:inline">
                {isSavedInItinerary ? 'Saved' : 'Save'}
              </span>
            </button>

            <button
              onClick={handleShare}
              className="p-2 rounded-lg bg-white hover:bg-[#F7F5EF] text-[#183C32] border border-[#E8E0D2] transition cursor-pointer"
              title="Share journey route"
            >
              <Share2 className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsFullTripCostModalOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-[#183C32] hover:bg-[#204e41] text-[#F7F5EF] text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer shadow-sm"
            >
              <DollarSign className="w-3.5 h-3.5 text-[#C4A46A]" />
              <span className="hidden sm:inline">Calculate Full Trip</span>
              <span className="sm:hidden">Trip Cost</span>
            </button>
          </div>
        </div>

        {/* Copy Toast */}
        {copiedLinkToast && (
          <div className="bg-[#183C32] text-[#F7F5EF] text-xs py-1.5 px-4 text-center font-medium border-t border-[#C4A46A]/30">
            Journey route link copied to clipboard!
          </div>
        )}
      </header>

      {/* 2. DYNAMIC JOURNEY SEARCH & CONTROL HERO */}
      <section className="bg-[#183C32] text-[#F7F5EF] py-8 lg:py-10 border-b border-[#C4A46A]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-[#C4A46A] mb-1">
                <Compass className="w-3.5 h-3.5" />
                <span>Doorstep Multimodal Journey Engine 2.0</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#F7F5EF] tracking-tight">
                {currentOrigin.split(',')[0]} ➔ {currentDestination.name}
              </h1>
              <p className="text-xs sm:text-sm text-[#E8E0D2]/80 mt-1">
                Verified turn-by-turn route intelligence from your home doorstep to the attraction landmark.
              </p>
            </div>

            <div className="flex items-center space-x-2 self-start md:self-auto">
              <button
                onClick={() => setIsEditingSearch((prev) => !prev)}
                className="px-3 py-1.5 rounded-lg bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/20 text-[#F7F5EF] border border-[#E8E0D2]/30 text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#C4A46A]" />
                <span>{isEditingSearch ? 'Hide Search Controls' : 'Edit Journey Search'}</span>
              </button>
            </div>
          </div>

          {/* Search Summary Bar / Inline Editor */}
          <div className="bg-[#FFFFFF] rounded-2xl p-4 sm:p-5 text-[#262824] shadow-xl border border-[#E8E0D2]">
            {isEditingSearch ? (
              /* Expanded Edit Search Mode */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-end">
                <div>
                  <label className="text-[11px] font-bold text-[#183C32] uppercase tracking-wider block mb-1">
                    Starting Location (From)
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C4A46A]" />
                    <input
                      type="text"
                      value={currentOrigin}
                      onChange={(e) => setCurrentOrigin(e.target.value)}
                      placeholder="e.g. New Delhi, London, Tokyo"
                      className="w-full pl-9 pr-3 py-2 bg-[#F7F5EF] text-xs font-semibold text-[#262824] rounded-lg border border-[#E8E0D2] focus:outline-none focus:border-[#C4A46A]"
                    />
                  </div>
                </div>

                <div className="lg:col-span-2">
                  <label className="text-[11px] font-bold text-[#183C32] uppercase tracking-wider block mb-1">
                    Destination Attraction (To)
                  </label>
                  <select
                    value={currentDestination.id}
                    onChange={(e) => {
                      const found = allDestinations.find((d) => d.id === e.target.value);
                      if (found) {
                        setCurrentDestination(found);
                        if (onSelectDestination) onSelectDestination(found);
                      }
                    }}
                    className="w-full px-3 py-2 bg-[#F7F5EF] text-xs font-semibold text-[#262824] rounded-lg border border-[#E8E0D2] focus:outline-none focus:border-[#C4A46A] cursor-pointer"
                  >
                    {allDestinations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.city}, {d.countryName})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#183C32] uppercase tracking-wider block mb-1">
                    Travel Dates
                  </label>
                  <input
                    type="text"
                    value={travelDates}
                    onChange={(e) => setTravelDates(e.target.value)}
                    placeholder="e.g. Oct 15 – Oct 22"
                    className="w-full px-3 py-2 bg-[#F7F5EF] text-xs font-medium text-[#262824] rounded-lg border border-[#E8E0D2] focus:outline-none focus:border-[#C4A46A]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-bold text-[#183C32] uppercase tracking-wider block mb-1">
                      Travellers
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={numTravellers}
                      onChange={(e) => setNumTravellers(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full px-3 py-2 bg-[#F7F5EF] text-xs font-semibold text-[#262824] rounded-lg border border-[#E8E0D2] focus:outline-none focus:border-[#C4A46A]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#183C32] uppercase tracking-wider block mb-1">
                      Tier
                    </label>
                    <select
                      value={travelTier}
                      onChange={(e) => setTravelTier(e.target.value as any)}
                      className="w-full px-2 py-2 bg-[#F7F5EF] text-xs font-semibold text-[#262824] rounded-lg border border-[#E8E0D2] focus:outline-none focus:border-[#C4A46A] cursor-pointer"
                    >
                      <option value="budget">Value</option>
                      <option value="standard">Standard</option>
                      <option value="luxury">Luxury</option>
                    </select>
                  </div>
                </div>
              </div>
            ) : (
              /* Summary Ribbon with Swap & Quick Edit */
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  {/* Origin City */}
                  <div className="flex items-center space-x-1.5 bg-[#F7F5EF] px-3 py-2 rounded-xl border border-[#E8E0D2]">
                    <MapPin className="w-4 h-4 text-[#C4A46A]" />
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#183C32]/70 block">From</span>
                      <strong className="text-[#183C32] font-semibold">{currentOrigin}</strong>
                    </div>
                  </div>

                  {/* Swap Button */}
                  <button
                    onClick={handleSwapLocations}
                    className="p-2 rounded-xl bg-white hover:bg-[#F7F5EF] border border-[#E8E0D2] text-[#183C32] transition cursor-pointer shadow-sm"
                    title="Swap starting point and destination"
                    aria-label="Swap starting point and destination"
                  >
                    <RefreshCw className="w-4 h-4 text-[#C4A46A]" />
                  </button>

                  {/* Destination */}
                  <div className="flex items-center space-x-1.5 bg-[#F7F5EF] px-3 py-2 rounded-xl border border-[#E8E0D2]">
                    <Compass className="w-4 h-4 text-[#183C32]" />
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#183C32]/70 block">To</span>
                      <strong className="text-[#183C32] font-semibold">{currentDestination.name}</strong>
                      <span className="text-[10px] text-[#262824]/60 ml-1">
                        ({currentDestination.city}, {currentDestination.countryName})
                      </span>
                    </div>
                  </div>

                  {/* Dates & Guests */}
                  <div className="hidden sm:flex items-center space-x-2 text-[11px] text-[#262824]/80 bg-[#F7F5EF] px-3 py-2 rounded-xl border border-[#E8E0D2]">
                    <Calendar className="w-3.5 h-3.5 text-[#C4A46A]" />
                    <span>{travelDates}</span>
                    <span className="text-[#E8E0D2]">·</span>
                    <Users className="w-3.5 h-3.5 text-[#183C32]" />
                    <span>{numTravellers} {numTravellers === 1 ? 'Guest' : 'Guests'}</span>
                    <span className="text-[#E8E0D2]">·</span>
                    <span className="capitalize font-semibold text-[#183C32]">{travelTier} Tier</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setIsEditingSearch(true)}
                    className="text-xs font-semibold text-[#183C32] hover:text-[#C4A46A] underline underline-offset-4 cursor-pointer transition"
                  >
                    Change Preferences
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. COMPLETE JOURNEY OVERVIEW & METRICS */}
      <section className="py-8 bg-[#F7F5EF] border-b border-[#E8E0D2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
            {/* 1. Distance */}
            <div className="bg-white p-3.5 rounded-xl border border-[#E8E0D2] shadow-sm">
              <span className="text-[10px] font-bold text-[#C4A46A] uppercase tracking-wider block">
                Total Distance
              </span>
              <strong className="text-lg font-serif font-bold text-[#183C32] block mt-0.5">
                {distanceKm.toLocaleString()} km
              </strong>
              <span className="text-[10px] text-[#262824]/60">Doorstep to attraction</span>
            </div>

            {/* 2. Estimated Duration */}
            <div className="bg-white p-3.5 rounded-xl border border-[#E8E0D2] shadow-sm">
              <span className="text-[10px] font-bold text-[#C4A46A] uppercase tracking-wider block">
                Selected Duration
              </span>
              <strong className="text-lg font-serif font-bold text-[#183C32] block mt-0.5">
                {selectedOption.durationFormatted}
              </strong>
              <span className="text-[10px] text-[#262824]/60">One-way total transit</span>
            </div>

            {/* 3. Number of Transfers */}
            <div className="bg-white p-3.5 rounded-xl border border-[#E8E0D2] shadow-sm">
              <span className="text-[10px] font-bold text-[#C4A46A] uppercase tracking-wider block">
                Transfers
              </span>
              <strong className="text-lg font-serif font-bold text-[#183C32] block mt-0.5">
                {selectedOption.transfers === 0 ? 'Direct (0)' : `${selectedOption.transfers} Transfer`}
              </strong>
              <span className="text-[10px] text-[#262824]/60">Seamless itinerary</span>
            </div>

            {/* 4. Departure Terminal */}
            <div className="bg-white p-3.5 rounded-xl border border-[#E8E0D2] shadow-sm">
              <span className="text-[10px] font-bold text-[#C4A46A] uppercase tracking-wider block truncate">
                Departure Hub
              </span>
              <strong className="text-xs font-bold text-[#183C32] block mt-1 truncate" title={selectedOption.departureLocation}>
                {selectedOption.departureLocation}
              </strong>
              <span className="text-[10px] text-[#262824]/60">{selectedOption.departureTime}</span>
            </div>

            {/* 5. Destination Terminal */}
            <div className="bg-white p-3.5 rounded-xl border border-[#E8E0D2] shadow-sm">
              <span className="text-[10px] font-bold text-[#C4A46A] uppercase tracking-wider block truncate">
                Arrival Hub
              </span>
              <strong className="text-xs font-bold text-[#183C32] block mt-1 truncate" title={selectedOption.arrivalLocation}>
                {selectedOption.arrivalLocation}
              </strong>
              <span className="text-[10px] text-[#262824]/60">{selectedOption.arrivalTime}</span>
            </div>

            {/* 6. Return Availability */}
            <div className="bg-white p-3.5 rounded-xl border border-[#E8E0D2] shadow-sm">
              <span className="text-[10px] font-bold text-[#C4A46A] uppercase tracking-wider block">
                Return Routes
              </span>
              <div className="flex items-center space-x-1 mt-1 text-[#183C32]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#C4A46A]" />
                <span className="text-xs font-bold">Daily Scheduled</span>
              </div>
              <span className="text-[10px] text-[#262824]/60">{returnDate} available</span>
            </div>
          </div>

          {/* VISUAL ROUTE TIMELINE (Stages 1 through 5) */}
          <div className="bg-white p-6 rounded-2xl border border-[#E8E0D2] shadow-sm mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E8E0D2] gap-2 mb-6">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C4A46A]">
                  Visual Route Blueprint
                </span>
                <h3 className="text-lg font-serif font-bold text-[#183C32]">
                  Doorstep-to-Destination Journey Stages
                </h3>
              </div>
              <div className="text-xs text-[#262824]/70">
                {isCrossCountry ? 'International Transcontinental Sequence' : 'Direct Intercity Route'}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 relative">
              {/* Stage 1 */}
              <div className="p-3.5 rounded-xl bg-[#F7F5EF] border border-[#E8E0D2]">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-[#C4A46A]">Stage 1</span>
                  <span className="text-[10px] text-[#262824]/50">~45 mins</span>
                </div>
                <strong className="text-sm font-semibold text-[#183C32] block">Home to Departure Hub</strong>
                <p className="text-[11px] text-[#262824]/70 mt-1">
                  Leave {currentOrigin.split(',')[0]} home via Airport Express Metro or Pre-booked Cab.
                </p>
                <div className="mt-2 text-[10px] text-[#183C32] font-medium">
                  Hub: {selectedOption.departureLocation}
                </div>
              </div>

              {/* Stage 2 */}
              <div className="p-3.5 rounded-xl bg-[#F7F5EF] border border-[#E8E0D2]">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-[#C4A46A]">Stage 2</span>
                  <span className="text-[10px] text-[#262824]/50">Check-in</span>
                </div>
                <strong className="text-sm font-semibold text-[#183C32] block">
                  {selectedOption.type === 'flight' ? 'Terminal Check-in & Security' : 'Station Boarding'}
                </strong>
                <p className="text-[11px] text-[#262824]/70 mt-1">
                  {selectedOption.type === 'flight'
                    ? 'Baggage drop and passport verification 2h before departure.'
                    : 'Platform boarding with digital reservation voucher.'}
                </p>
                <div className="mt-2 text-[10px] text-[#183C32] font-medium">
                  {selectedOption.baggageInfo}
                </div>
              </div>

              {/* Stage 3 */}
              <div className="p-3.5 rounded-xl bg-[#F7F5EF] border border-[#E8E0D2] relative ring-1 ring-[#C4A46A]/50">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-[#C4A46A]">Stage 3 · Core Transit</span>
                  <span className="text-[10px] text-[#262824]/50">{selectedOption.durationFormatted}</span>
                </div>
                <strong className="text-sm font-semibold text-[#183C32] block">{selectedOption.name}</strong>
                <p className="text-[11px] text-[#262824]/70 mt-1">
                  {selectedOption.provider} · Departs {selectedOption.departureTime}.
                </p>
                <div className="mt-2 text-[10px] text-[#183C32] font-semibold">
                  Arrives: {selectedOption.arrivalTime}
                </div>
              </div>

              {/* Stage 4 */}
              <div className="p-3.5 rounded-xl bg-[#F7F5EF] border border-[#E8E0D2]">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-[#C4A46A]">Stage 4</span>
                  <span className="text-[10px] text-[#262824]/50">~30 mins</span>
                </div>
                <strong className="text-sm font-semibold text-[#183C32] block">Arrival Hub to Attraction</strong>
                <p className="text-[11px] text-[#262824]/70 mt-1">
                  Local metro, shuttle bus, or pre-paid e-rickshaw to {currentDestination.name}.
                </p>
                <div className="mt-2 text-[10px] text-[#183C32] font-medium">
                  Arrival: {currentDestination.city}
                </div>
              </div>

              {/* Stage 5 */}
              <div className="p-3.5 rounded-xl bg-[#F7F5EF] border border-[#E8E0D2]">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-[#C4A46A]">Stage 5</span>
                  <span className="text-[10px] text-[#262824]/50">{returnDate}</span>
                </div>
                <strong className="text-sm font-semibold text-[#183C32] block">Return Journey Plan</strong>
                <p className="text-[11px] text-[#262824]/70 mt-1">
                  Reverse itinerary with scheduled return departures guaranteed.
                </p>
                <div className="mt-2 text-[10px] text-[#183C32] font-medium">
                  Est: {renderPrice(selectedReturnPerson)} roundtrip
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SMART TRAVEL RECOMMENDATIONS (Cheapest, Fastest, Best Value) */}
      <section className="py-8 bg-[#FFFFFF] border-b border-[#E8E0D2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 pb-3 border-b border-[#E8E0D2] gap-3">
            <div>
              <div className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-[#C4A46A]">
                <Award className="w-3.5 h-3.5 text-[#C4A46A]" />
                <span>Our Recommendation For You</span>
              </div>
              <h2 className="text-2xl font-serif font-bold text-[#183C32] mt-0.5">
                Intelligent Comparison & Smart Picks
              </h2>
            </div>

            {/* Smart Preference Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[11px] text-[#262824]/60 mr-1 font-medium">Rank by:</span>
              <button
                onClick={() => setRecommendationFilter('all')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  recommendationFilter === 'all'
                    ? 'bg-[#183C32] text-[#F7F5EF]'
                    : 'bg-[#F7F5EF] text-[#262824] hover:bg-[#E8E0D2]'
                }`}
              >
                All Ranked
              </button>
              <button
                onClick={() => setRecommendationFilter('cheapest')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  recommendationFilter === 'cheapest'
                    ? 'bg-[#183C32] text-[#F7F5EF]'
                    : 'bg-[#F7F5EF] text-[#262824] hover:bg-[#E8E0D2]'
                }`}
              >
                Lowest Price
              </button>
              <button
                onClick={() => setRecommendationFilter('fastest')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  recommendationFilter === 'fastest'
                    ? 'bg-[#183C32] text-[#F7F5EF]'
                    : 'bg-[#F7F5EF] text-[#262824] hover:bg-[#E8E0D2]'
                }`}
              >
                Shortest Duration
              </button>
              <button
                onClick={() => setRecommendationFilter('comfort')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  recommendationFilter === 'comfort'
                    ? 'bg-[#183C32] text-[#F7F5EF]'
                    : 'bg-[#F7F5EF] text-[#262824] hover:bg-[#E8E0D2]'
                }`}
              >
                Max Comfort
              </button>
              <button
                onClick={() => setRecommendationFilter('family')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  recommendationFilter === 'family'
                    ? 'bg-[#183C32] text-[#F7F5EF]'
                    : 'bg-[#F7F5EF] text-[#262824] hover:bg-[#E8E0D2]'
                }`}
              >
                Families
              </button>
              <button
                onClick={() => setRecommendationFilter('solo')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  recommendationFilter === 'solo'
                    ? 'bg-[#183C32] text-[#F7F5EF]'
                    : 'bg-[#F7F5EF] text-[#262824] hover:bg-[#E8E0D2]'
                }`}
              >
                Solo Travellers
              </button>
            </div>
          </div>

          {/* Smart Choices Highlight Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
            {/* 1. Cheapest */}
            {smartChoices.cheapest && (
              <div
                onClick={() => setSelectedOptionId(smartChoices.cheapest.id)}
                className={`p-4 rounded-xl border transition cursor-pointer ${
                  selectedOptionId === smartChoices.cheapest.id
                    ? 'bg-[#F7F5EF] border-[#183C32] ring-2 ring-[#183C32]/30'
                    : 'bg-white border-[#E8E0D2] hover:border-[#183C32]/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-[#183C32] tracking-wider text-[10px] uppercase flex items-center space-x-1">
                    <TrendingDown className="w-3 h-3 text-[#C4A46A]" />
                    <span>★ Cheapest Option</span>
                  </span>
                  <span className="text-[10px] text-[#262824]/60 font-mono">
                    {smartChoices.cheapest.durationFormatted}
                  </span>
                </div>
                <h4 className="font-bold text-[#183C32] text-sm truncate">{smartChoices.cheapest.name}</h4>
                <p className="text-[11px] text-[#262824]/70 mt-0.5 truncate">{smartChoices.cheapest.provider}</p>
                <div className="mt-3 flex items-baseline justify-between">
                  <div>
                    <span className="text-lg font-serif font-bold text-[#183C32]">
                      {renderPrice(smartChoices.cheapest.estimatedCostUSD)}
                    </span>
                    <span className="text-[10px] text-[#262824]/60 ml-1">/ person</span>
                  </div>
                  <span className="text-[11px] font-semibold text-[#C4A46A]">
                    Total: {renderPrice(smartChoices.cheapest.estimatedCostUSD * numTravellers)}
                  </span>
                </div>
              </div>
            )}

            {/* 2. Fastest */}
            {smartChoices.fastest && (
              <div
                onClick={() => setSelectedOptionId(smartChoices.fastest.id)}
                className={`p-4 rounded-xl border transition cursor-pointer ${
                  selectedOptionId === smartChoices.fastest.id
                    ? 'bg-[#F7F5EF] border-[#183C32] ring-2 ring-[#183C32]/30'
                    : 'bg-white border-[#E8E0D2] hover:border-[#183C32]/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-[#183C32] tracking-wider text-[10px] uppercase flex items-center space-x-1">
                    <Clock className="w-3 h-3 text-[#C4A46A]" />
                    <span>★ Fastest Option</span>
                  </span>
                  <span className="text-[10px] text-[#262824]/60 font-mono">
                    {smartChoices.fastest.durationFormatted}
                  </span>
                </div>
                <h4 className="font-bold text-[#183C32] text-sm truncate">{smartChoices.fastest.name}</h4>
                <p className="text-[11px] text-[#262824]/70 mt-0.5 truncate">{smartChoices.fastest.provider}</p>
                <div className="mt-3 flex items-baseline justify-between">
                  <div>
                    <span className="text-lg font-serif font-bold text-[#183C32]">
                      {renderPrice(smartChoices.fastest.estimatedCostUSD)}
                    </span>
                    <span className="text-[10px] text-[#262824]/60 ml-1">/ person</span>
                  </div>
                  <span className="text-[11px] font-semibold text-[#C4A46A]">
                    Total: {renderPrice(smartChoices.fastest.estimatedCostUSD * numTravellers)}
                  </span>
                </div>
              </div>
            )}

            {/* 3. Best Value */}
            {smartChoices.bestValue && (
              <div
                onClick={() => setSelectedOptionId(smartChoices.bestValue.id)}
                className={`p-4 rounded-xl border transition cursor-pointer ${
                  selectedOptionId === smartChoices.bestValue.id
                    ? 'bg-[#F7F5EF] border-[#183C32] ring-2 ring-[#183C32]/30'
                    : 'bg-white border-[#E8E0D2] hover:border-[#183C32]/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-[#183C32] tracking-wider text-[10px] uppercase flex items-center space-x-1">
                    <Sparkles className="w-3 h-3 text-[#C4A46A]" />
                    <span>★ Best Value</span>
                  </span>
                  <span className="text-[10px] text-[#262824]/60 font-mono">
                    {smartChoices.bestValue.durationFormatted}
                  </span>
                </div>
                <h4 className="font-bold text-[#183C32] text-sm truncate">{smartChoices.bestValue.name}</h4>
                <p className="text-[11px] text-[#262824]/70 mt-0.5 truncate">{smartChoices.bestValue.provider}</p>
                <div className="mt-3 flex items-baseline justify-between">
                  <div>
                    <span className="text-lg font-serif font-bold text-[#183C32]">
                      {renderPrice(smartChoices.bestValue.estimatedCostUSD)}
                    </span>
                    <span className="text-[10px] text-[#262824]/60 ml-1">/ person</span>
                  </div>
                  <span className="text-[11px] font-semibold text-[#C4A46A]">
                    Total: {renderPrice(smartChoices.bestValue.estimatedCostUSD * numTravellers)}
                  </span>
                </div>
              </div>
            )}

            {/* 4. Most Comfortable */}
            {smartChoices.mostComfortable && (
              <div
                onClick={() => setSelectedOptionId(smartChoices.mostComfortable.id)}
                className={`p-4 rounded-xl border transition cursor-pointer ${
                  selectedOptionId === smartChoices.mostComfortable.id
                    ? 'bg-[#F7F5EF] border-[#183C32] ring-2 ring-[#183C32]/30'
                    : 'bg-white border-[#E8E0D2] hover:border-[#183C32]/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-[#183C32] tracking-wider text-[10px] uppercase flex items-center space-x-1">
                    <Award className="w-3 h-3 text-[#C4A46A]" />
                    <span>★ Most Comfortable</span>
                  </span>
                  <span className="text-[10px] text-[#262824]/60 font-mono">
                    {smartChoices.mostComfortable.durationFormatted}
                  </span>
                </div>
                <h4 className="font-bold text-[#183C32] text-sm truncate">{smartChoices.mostComfortable.name}</h4>
                <p className="text-[11px] text-[#262824]/70 mt-0.5 truncate">{smartChoices.mostComfortable.provider}</p>
                <div className="mt-3 flex items-baseline justify-between">
                  <div>
                    <span className="text-lg font-serif font-bold text-[#183C32]">
                      {renderPrice(smartChoices.mostComfortable.estimatedCostUSD)}
                    </span>
                    <span className="text-[10px] text-[#262824]/60 ml-1">/ person</span>
                  </div>
                  <span className="text-[11px] font-semibold text-[#C4A46A]">
                    Total: {renderPrice(smartChoices.mostComfortable.estimatedCostUSD * numTravellers)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. MULTIMODAL TRANSPORT COMPARISON (Grouped by Provider or Flat View) */}
      <section className="py-8 bg-[#F7F5EF] border-b border-[#E8E0D2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#C4A46A]">
                Comprehensive Modal Analysis
              </span>
              <h3 className="text-xl font-serif font-bold text-[#183C32]">
                Available Transport Options ({displayedTransportOptions.length} distinct services)
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Grouping Mode Switcher */}
              <div className="flex bg-white p-0.5 rounded-lg border border-[#E8E0D2] text-xs">
                <button
                  onClick={() => setViewGroupingMode('provider')}
                  className={`px-3 py-1.5 rounded-md font-semibold transition cursor-pointer ${
                    viewGroupingMode === 'provider'
                      ? 'bg-[#183C32] text-[#F7F5EF]'
                      : 'text-[#262824]/70 hover:text-[#183C32]'
                  }`}
                >
                  Grouped by Provider
                </button>
                <button
                  onClick={() => setViewGroupingMode('flat')}
                  className={`px-3 py-1.5 rounded-md font-semibold transition cursor-pointer ${
                    viewGroupingMode === 'flat'
                      ? 'bg-[#183C32] text-[#F7F5EF]'
                      : 'text-[#262824]/70 hover:text-[#183C32]'
                  }`}
                >
                  All Cards
                </button>
              </div>

              {/* Mode Category Filter Tabs */}
              <div className="flex flex-wrap items-center gap-1 text-xs bg-white p-0.5 rounded-lg border border-[#E8E0D2]">
                <button
                  onClick={() => setActiveTab('all')}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                    activeTab === 'all'
                      ? 'bg-[#183C32] text-[#F7F5EF]'
                      : 'text-[#262824]/70 hover:bg-[#F7F5EF]'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setActiveTab('flight')}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer flex items-center space-x-1 ${
                    activeTab === 'flight'
                      ? 'bg-[#183C32] text-[#F7F5EF]'
                      : 'text-[#262824]/70 hover:bg-[#F7F5EF]'
                  }`}
                >
                  <Plane className="w-3 h-3 text-[#C4A46A]" />
                  <span>Flights</span>
                </button>
                <button
                  onClick={() => setActiveTab('train')}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer flex items-center space-x-1 ${
                    activeTab === 'train'
                      ? 'bg-[#183C32] text-[#F7F5EF]'
                      : 'text-[#262824]/70 hover:bg-[#F7F5EF]'
                  }`}
                >
                  <Train className="w-3 h-3 text-[#C4A46A]" />
                  <span>Rail</span>
                </button>
                <button
                  onClick={() => setActiveTab('bus')}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer flex items-center space-x-1 ${
                    activeTab === 'bus'
                      ? 'bg-[#183C32] text-[#F7F5EF]'
                      : 'text-[#262824]/70 hover:bg-[#F7F5EF]'
                  }`}
                >
                  <Bus className="w-3 h-3 text-[#C4A46A]" />
                  <span>Coach</span>
                </button>
                <button
                  onClick={() => setActiveTab('car')}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer flex items-center space-x-1 ${
                    activeTab === 'car'
                      ? 'bg-[#183C32] text-[#F7F5EF]'
                      : 'text-[#262824]/70 hover:bg-[#F7F5EF]'
                  }`}
                >
                  <Car className="w-3 h-3 text-[#C4A46A]" />
                  <span>Car</span>
                </button>
                <button
                  onClick={() => setActiveTab('taxi')}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer flex items-center space-x-1 ${
                    activeTab === 'taxi'
                      ? 'bg-[#183C32] text-[#F7F5EF]'
                      : 'text-[#262824]/70 hover:bg-[#F7F5EF]'
                  }`}
                >
                  <Navigation className="w-3 h-3 text-[#C4A46A]" />
                  <span>Cab</span>
                </button>
              </div>
            </div>
          </div>

          {/* GROUPED BY PROVIDER DISPLAY */}
          {viewGroupingMode === 'provider' ? (
            <div className="space-y-6">
              {providerGroups.map((group) => (
                <div
                  key={group.providerName}
                  className="bg-white rounded-2xl border border-[#E8E0D2] overflow-hidden shadow-sm"
                >
                  {/* Provider Header Banner */}
                  <div className="bg-[#F7F5EF] p-4 border-b border-[#E8E0D2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-white border border-[#E8E0D2] flex items-center justify-center flex-shrink-0 text-[#183C32] shadow-sm">
                        {getTransportIcon(group.providerType)}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-[#183C32] text-[#F7F5EF]">
                            Operator / Fleet
                          </span>
                          <span className="text-xs text-[#262824]/60">
                            {group.options.length} {group.options.length === 1 ? 'Service Tier' : 'Service Tiers'}
                          </span>
                        </div>
                        <h4 className="text-base font-bold text-[#183C32] mt-0.5 font-serif">
                          {group.providerName}
                        </h4>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 self-end sm:self-auto text-xs">
                      <div className="text-right">
                        <span className="text-[10px] text-[#262824]/60 uppercase block">Starting From</span>
                        <span className="text-base font-serif font-bold text-[#183C32]">
                          {renderPrice(group.minCostUSD)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Provider's Options List */}
                  <div className="p-4 space-y-3">
                    {group.options.map((opt) => {
                      const isSelected = opt.id === selectedOption.id;
                      const perPerson = opt.estimatedCostUSD;
                      const groupTotal = perPerson * numTravellers;

                      return (
                        <div
                          key={opt.id}
                          onClick={() => setSelectedOptionId(opt.id)}
                          className={`p-4 rounded-xl border transition cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                            isSelected
                              ? 'bg-[#F7F5EF] border-[#183C32] ring-2 ring-[#183C32]/25 shadow-sm'
                              : 'bg-white border-[#E8E0D2] hover:border-[#183C32]/40'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 mb-1.5">
                              {renderRecommendationBadge(opt.recommendationTag)}
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white text-[#183C32] border border-[#E8E0D2]">
                                {opt.verificationStatus}
                              </span>
                              <span className="text-[10px] text-[#262824]/60">
                                {opt.convenience}
                              </span>
                            </div>

                            <h5 className="text-base font-bold text-[#183C32] truncate">
                              {opt.name}
                            </h5>

                            {/* Terminals & Timing */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 pt-2 border-t border-[#E8E0D2]/50 text-xs">
                              <div>
                                <span className="text-[10px] uppercase font-bold text-[#C4A46A] block">
                                  Departure: {opt.departureLocation}
                                </span>
                                <span className="text-[11px] text-[#262824]/70 font-mono">
                                  Time: {opt.departureTime}
                                </span>
                              </div>
                              <div>
                                <span className="text-[10px] uppercase font-bold text-[#C4A46A] block">
                                  Arrival: {opt.arrivalLocation}
                                </span>
                                <span className="text-[11px] text-[#262824]/70 font-mono">
                                  Time: {opt.arrivalTime}
                                </span>
                              </div>
                            </div>

                            {/* Baggage & Policy */}
                            <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-[#262824]/70">
                              <span className="flex items-center space-x-1">
                                <Luggage className="w-3.5 h-3.5 text-[#C4A46A]" />
                                <span>{opt.baggageInfo}</span>
                              </span>
                              <span>·</span>
                              <span className="flex items-center space-x-1">
                                <ShieldCheck className="w-3.5 h-3.5 text-[#183C32]" />
                                <span>{opt.cancellationPolicy}</span>
                              </span>
                            </div>
                          </div>

                          {/* Pricing & Selection */}
                          <div className="flex flex-row lg:flex-col items-end justify-between lg:justify-center border-t lg:border-t-0 pt-3 lg:pt-0 border-[#E8E0D2] lg:pl-6 lg:border-l lg:border-[#E8E0D2] flex-shrink-0 gap-3">
                            <div className="text-left lg:text-right">
                              <div className="text-xs text-[#262824]/60">
                                Duration: <strong className="text-[#183C32] font-mono">{opt.durationFormatted}</strong>
                              </div>
                              <div className="text-[11px] text-emerald-800 flex items-center lg:justify-end space-x-1 mt-0.5">
                                <Leaf className="w-3 h-3 text-[#183C32]" />
                                <span>{opt.co2Kg} kg CO₂</span>
                              </div>
                            </div>

                            <div className="text-right">
                              <span className="text-[10px] text-[#262824]/60 uppercase block">One-Way Fare</span>
                              <div className="text-xl font-serif font-bold text-[#183C32]">
                                {renderPrice(perPerson)}
                                <span className="text-xs font-sans font-normal text-[#262824]/60 ml-1">/ person</span>
                              </div>
                              {numTravellers > 1 && (
                                <span className="text-xs font-semibold text-[#C4A46A] block mt-0.5">
                                  Total: {renderPrice(groupTotal)}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center space-x-2">
                              <a
                                href={opt.bookingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#F7F5EF] text-[#183C32] border border-[#E8E0D2] text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
                              >
                                <span>Official Link</span>
                                <ExternalLink className="w-3 h-3 text-[#C4A46A]" />
                              </a>

                              <button
                                onClick={() => setSelectedOptionId(opt.id)}
                                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center space-x-1 ${
                                  isSelected
                                    ? 'bg-[#183C32] text-[#F7F5EF]'
                                    : 'bg-[#F7F5EF] hover:bg-[#E8E0D2] text-[#183C32] border border-[#E8E0D2]'
                                }`}
                              >
                                <span>{isSelected ? 'Selected' : 'Select'}</span>
                                {isSelected && <Check className="w-3.5 h-3.5 text-[#C4A46A]" />}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* FLAT RANKED CARDS DISPLAY */
            <div className="space-y-4">
              {displayedTransportOptions.map((opt) => {
                const isSelected = opt.id === selectedOption.id;
                const perPerson = opt.estimatedCostUSD;
                const groupTotal = perPerson * numTravellers;

                return (
                  <div
                    key={opt.id}
                    onClick={() => setSelectedOptionId(opt.id)}
                    className={`bg-white rounded-2xl border p-5 transition cursor-pointer shadow-sm ${
                      isSelected
                        ? 'border-[#183C32] ring-2 ring-[#183C32]/25 shadow-md'
                        : 'border-[#E8E0D2] hover:border-[#183C32]/40'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      {/* Left: Mode Title, Provider, Badges */}
                      <div className="flex items-start space-x-4 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-[#F7F5EF] border border-[#E8E0D2] flex items-center justify-center flex-shrink-0 text-[#183C32]">
                          {getTransportIcon(opt.type)}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            {renderRecommendationBadge(opt.recommendationTag)}
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#F7F5EF] text-[#183C32] border border-[#E8E0D2]">
                              {opt.verificationStatus}
                            </span>
                            <span className="text-[10px] text-[#262824]/60 font-medium">
                              {opt.convenience}
                            </span>
                          </div>

                          <h4 className="text-base sm:text-lg font-bold text-[#183C32] truncate">
                            {opt.name}
                          </h4>
                          <p className="text-xs text-[#262824]/75 font-medium mt-0.5">
                            Operator: <strong>{opt.provider}</strong>
                          </p>

                          {/* Terminal Route Details */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 pt-3 border-t border-[#E8E0D2]/60 text-xs">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-[#C4A46A] block">
                                Departure Terminal
                              </span>
                              <span className="text-[#183C32] font-semibold block truncate">
                                {opt.departureLocation}
                              </span>
                              <span className="text-[11px] text-[#262824]/60 block font-mono">
                                Dep: {opt.departureTime}
                              </span>
                            </div>

                            <div>
                              <span className="text-[10px] uppercase font-bold text-[#C4A46A] block">
                                Arrival Terminal
                              </span>
                              <span className="text-[#183C32] font-semibold block truncate">
                                {opt.arrivalLocation}
                              </span>
                              <span className="text-[11px] text-[#262824]/60 block font-mono">
                                Arr: {opt.arrivalTime}
                              </span>
                            </div>
                          </div>

                          {/* Baggage & Cancellation */}
                          <div className="flex flex-wrap items-center gap-3 mt-2.5 text-[11px] text-[#262824]/70">
                            <span className="flex items-center space-x-1">
                              <Luggage className="w-3.5 h-3.5 text-[#C4A46A]" />
                              <span>{opt.baggageInfo}</span>
                            </span>
                            <span>·</span>
                            <span className="flex items-center space-x-1">
                              <ShieldCheck className="w-3.5 h-3.5 text-[#183C32]" />
                              <span>{opt.cancellationPolicy}</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Duration, Distance, Pricing & CTA */}
                      <div className="flex flex-row lg:flex-col items-end justify-between lg:justify-center border-t lg:border-t-0 pt-3 lg:pt-0 border-[#E8E0D2] lg:pl-6 lg:border-l lg:border-[#E8E0D2] flex-shrink-0 gap-3">
                        <div className="text-left lg:text-right">
                          <div className="text-xs text-[#262824]/60">
                            Duration: <strong className="text-[#183C32] font-mono">{opt.durationFormatted}</strong>
                          </div>
                          <div className="text-xs text-[#262824]/60">
                            Distance: <strong className="text-[#183C32] font-mono">{opt.distanceKm.toLocaleString()} km</strong>
                          </div>
                          <div className="text-[11px] text-[#183C32] flex items-center lg:justify-end space-x-1 mt-0.5">
                            <Leaf className="w-3 h-3 text-[#C4A46A]" />
                            <span>{opt.co2Kg} kg CO₂</span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-[10px] text-[#262824]/60 uppercase block">Estimated One-Way</span>
                          <div className="text-xl sm:text-2xl font-serif font-bold text-[#183C32]">
                            {renderPrice(perPerson)}
                            <span className="text-xs font-sans font-normal text-[#262824]/60 ml-1">/ person</span>
                          </div>
                          {numTravellers > 1 && (
                            <span className="text-xs font-semibold text-[#C4A46A] block mt-0.5">
                              Total for {numTravellers}: {renderPrice(groupTotal)}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center space-x-2">
                          <a
                            href={opt.bookingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#F7F5EF] text-[#183C32] border border-[#E8E0D2] text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
                          >
                            <span>Official Booking</span>
                            <ExternalLink className="w-3 h-3 text-[#C4A46A]" />
                          </a>

                          <button
                            onClick={() => setSelectedOptionId(opt.id)}
                            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center space-x-1 ${
                              isSelected
                                ? 'bg-[#183C32] text-[#F7F5EF]'
                                : 'bg-[#F7F5EF] hover:bg-[#E8E0D2] text-[#183C32]'
                            }`}
                          >
                            <span>{isSelected ? 'Selected' : 'Select'}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-[#C4A46A]" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 6. DETAILED PRICE BREAKDOWN & ESTIMATE EXPLANATION */}
      <section className="py-8 bg-[#FFFFFF] border-b border-[#E8E0D2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#F7F5EF] rounded-2xl p-6 border border-[#E8E0D2]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E8E0D2] gap-2 mb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C4A46A]">
                  Itemized Tariff Transparency
                </span>
                <h3 className="text-lg font-serif font-bold text-[#183C32]">
                  Price Breakdown for {selectedOption.name}
                </h3>
              </div>
              <div className="text-xs text-[#262824]/70">
                Verification: <strong>{selectedOption.verificationStatus}</strong>
              </div>
            </div>

            {/* Fare Breakdown Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Itemized Table */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1.5 border-b border-[#E8E0D2]">
                  <span className="text-[#262824]/75">Base Carrier Ticket Fare</span>
                  <span className="font-semibold text-[#183C32]">
                    {renderPrice(selectedOption.priceBreakdown.baseFareUSD)}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#E8E0D2]">
                  <span className="text-[#262824]/75">Airport / Terminal & Security Taxes</span>
                  <span className="font-semibold text-[#183C32]">
                    {renderPrice(selectedOption.priceBreakdown.taxesAndFeesUSD)}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#E8E0D2]">
                  <span className="text-[#262824]/75">Standard Luggage Allowance</span>
                  <span className="font-semibold text-[#183C32]">Included ($0)</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#E8E0D2]">
                  <span className="text-[#262824]/75">Seat Reservation Allocation</span>
                  <span className="font-semibold text-[#183C32]">
                    {renderPrice(selectedOption.priceBreakdown.seatSelectionUSD)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 text-sm font-bold border-t border-[#183C32]/30">
                  <span className="text-[#183C32]">Total One-Way Fare (Per Person)</span>
                  <span className="text-[#183C32]">{renderPrice(selectedOneWayPerson)}</span>
                </div>
                {numTravellers > 1 && (
                  <div className="flex justify-between text-xs text-[#C4A46A] font-semibold">
                    <span>One-Way Total ({numTravellers} Travellers)</span>
                    <span>{renderPrice(selectedOneWayGroup)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-1 text-sm font-bold text-[#183C32]">
                  <span>Estimated Roundtrip Total ({numTravellers} Travellers)</span>
                  <span className="text-base text-[#183C32] font-serif">{renderPrice(selectedReturnGroup)}</span>
                </div>
              </div>

              {/* Explanatory Context & How Was This Calculated */}
              <div className="bg-white p-4 rounded-xl border border-[#E8E0D2] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[#183C32] flex items-center space-x-1.5">
                      <HelpCircle className="w-4 h-4 text-[#C4A46A]" />
                      <span>How Was This Price Calculated?</span>
                    </span>
                    <button
                      onClick={() => setIsPriceCalcExplanationOpen((prev) => !prev)}
                      className="text-xs text-[#C4A46A] hover:underline cursor-pointer"
                    >
                      {isPriceCalcExplanationOpen ? 'Collapse' : 'Learn More'}
                    </button>
                  </div>
                  <p className="text-[11px] text-[#262824]/75 leading-relaxed">
                    Fares are calculated based on great-circle geodesic distance ({distanceKm.toLocaleString()} km),
                    active regional aviation tariff indices, highway toll taxes, and carrier luggage policies.
                    Return estimations incorporate average roundtrip advance booking savings (~15% below double one-way fares).
                  </p>
                  {isPriceCalcExplanationOpen && (
                    <div className="mt-3 pt-3 border-t border-[#E8E0D2] text-[11px] space-y-1 text-[#262824]/80">
                      <div>• <strong>Aviation Baseline:</strong> $0.085–$0.11/km depending on long-haul vs regional corridor.</div>
                      <div>• <strong>Currency Exchange:</strong> Rates pegged to official live bank conversions for {selectedCurrency}.</div>
                      <div>• <strong>Luggage Guarantee:</strong> Primary cabin & checked allowances verified per carrier contract rules.</div>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-[#E8E0D2] flex items-center justify-between text-xs">
                  <span className="text-[#262824]/60">Ready to plan entire budget?</span>
                  <button
                    onClick={() => onOpenTripBudget(currentDestination, selectedOption)}
                    className="text-xs font-bold text-[#183C32] hover:text-[#C4A46A] flex items-center space-x-1 cursor-pointer"
                  >
                    <span>Launch Budget Plan</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. INTERACTIVE ROUTE MAP & GEOGRAPHY */}
      <section className="py-8 bg-[#F7F5EF] border-b border-[#E8E0D2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#C4A46A]">
                Geographic Trajectory
              </span>
              <h3 className="text-lg font-serif font-bold text-[#183C32]">
                Interactive Doorstep Route Visualization
              </h3>
            </div>
            <div className="flex items-center space-x-2">
              <a
                href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(currentOrigin)}&destination=${currentDestination.lat},${currentDestination.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#F7F5EF] text-[#183C32] border border-[#E8E0D2] text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5 text-[#C4A46A]" />
                <span>Open in Google Maps Navigation</span>
                <ExternalLink className="w-3 h-3 text-[#C4A46A]" />
              </a>
              <button
                onClick={() => setIsFullMapExpanded((prev) => !prev)}
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#F7F5EF] text-[#183C32] border border-[#E8E0D2] text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
              >
                {isFullMapExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span>{isFullMapExpanded ? 'Normal Map' : 'Expand View'}</span>
              </button>
            </div>
          </div>

          <div
            className={`rounded-2xl overflow-hidden border border-[#E8E0D2] shadow-sm relative transition-all duration-300 ${
              isFullMapExpanded ? 'h-[650px]' : 'h-[360px] sm:h-[420px]'
            }`}
          >
            <iframe
              title="Interactive Journey Map"
              width="100%"
              height="100%"
              frameBorder="0"
              scrolling="no"
              marginHeight={0}
              marginWidth={0}
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${Math.min(
                originInfo.lng,
                currentDestination.lng
              ) - 3}%2C${Math.min(originInfo.lat, currentDestination.lat) - 3}%2C${Math.max(
                originInfo.lng,
                currentDestination.lng
              ) + 3}%2C${Math.max(originInfo.lat, currentDestination.lat) + 3}&layer=mapnik&marker=${
                currentDestination.lat
              }%2C${currentDestination.lng}`}
              className="w-full h-full filter saturate-90"
            ></iframe>

            {/* Floating Origin & Destination Overlay Badges */}
            <div className="absolute top-4 left-4 z-10 flex flex-col gap-2 max-w-xs">
              <div className="bg-white/95 backdrop-blur-sm p-3 rounded-xl border border-[#E8E0D2] shadow-md text-xs">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#183C32]"></span>
                  <span className="font-bold text-[#183C32]">Origin (Doorstep):</span>
                </div>
                <span className="text-[11px] text-[#262824]/80 block mt-0.5">{currentOrigin}</span>
                <span className="text-[10px] text-[#262824]/50 font-mono">
                  GPS: {originInfo.lat.toFixed(4)}, {originInfo.lng.toFixed(4)}
                </span>
              </div>

              <div className="bg-white/95 backdrop-blur-sm p-3 rounded-xl border border-[#E8E0D2] shadow-md text-xs">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C4A46A]"></span>
                  <span className="font-bold text-[#183C32]">Destination:</span>
                </div>
                <span className="text-[11px] text-[#262824]/80 block mt-0.5">{currentDestination.name}</span>
                <span className="text-[10px] text-[#262824]/50 font-mono">
                  GPS: {currentDestination.lat.toFixed(4)}, {currentDestination.lng.toFixed(4)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. EXPANDABLE TRAVEL REQUIREMENTS & ESSENTIALS ACCORDIONS */}
      <section className="py-8 bg-[#FFFFFF] border-b border-[#E8E0D2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C4A46A]">
              Pre-Departure Guidance
            </span>
            <h3 className="text-xl font-serif font-bold text-[#183C32]">
              Travel Requirements, Airport Terminals & Safety Advisories
            </h3>
          </div>

          {/* 1. Travel Requirements (Passport, Visa, Insurance, IDP) */}
          <div className="bg-[#F7F5EF] rounded-xl border border-[#E8E0D2] overflow-hidden">
            <button
              onClick={() => setExpandedRequirements((prev) => !prev)}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#E8E0D2]/40 transition cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <ShieldCheck className="w-5 h-5 text-[#C4A46A]" />
                <span className="font-serif font-bold text-[#183C32] text-sm">
                  Passport, Visa & Border Requirements ({currentDestination.countryName})
                </span>
              </div>
              {expandedRequirements ? <ChevronUp className="w-4 h-4 text-[#183C32]" /> : <ChevronDown className="w-4 h-4 text-[#183C32]" />}
            </button>
            {expandedRequirements && (
              <div className="px-5 pb-5 pt-1 text-xs text-[#262824]/80 border-t border-[#E8E0D2]/60 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <strong className="text-[#183C32] block font-semibold mb-1">Passport Validity:</strong>
                  <p>Passports must possess at least 6 months remaining validity from scheduled entry date and two blank pages for immigration stamps.</p>
                </div>
                <div>
                  <strong className="text-[#183C32] block font-semibold mb-1">Visa Authorization:</strong>
                  <p>
                    {isCrossCountry
                      ? 'Official eVisa / Electronic Travel Authorization required before boarding. Ensure online issuance at least 5 business days in advance.'
                      : 'Domestic travel within national borders: Valid government Photo ID (Driver Licence or National ID) required.'}
                  </p>
                </div>
                <div>
                  <strong className="text-[#183C32] block font-semibold mb-1">Insurance & Driving:</strong>
                  <p>Comprehensive travel medical insurance recommended with minimum $50,000 emergency evacuation coverage. International Driving Permit (IDP) required for self-drive.</p>
                </div>
              </div>
            )}
          </div>

          {/* 2. Baggage Rules */}
          <div className="bg-[#F7F5EF] rounded-xl border border-[#E8E0D2] overflow-hidden">
            <button
              onClick={() => setExpandedBaggage((prev) => !prev)}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#E8E0D2]/40 transition cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <Luggage className="w-5 h-5 text-[#C4A46A]" />
                <span className="font-serif font-bold text-[#183C32] text-sm">
                  Baggage Allowances & Cargo Policies ({selectedOption.name})
                </span>
              </div>
              {expandedBaggage ? <ChevronUp className="w-4 h-4 text-[#183C32]" /> : <ChevronDown className="w-4 h-4 text-[#183C32]" />}
            </button>
            {expandedBaggage && (
              <div className="px-5 pb-5 pt-1 text-xs text-[#262824]/80 border-t border-[#E8E0D2]/60 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <strong className="text-[#183C32] block font-semibold mb-1">Cabin Baggage:</strong>
                  <p>1 piece up to 7 kg (55 x 35 x 25 cm) plus 1 compact personal item (laptop bag/purse) under seat.</p>
                </div>
                <div>
                  <strong className="text-[#183C32] block font-semibold mb-1">Checked Baggage & Prohibited Items:</strong>
                  <p>Standard allowance includes 1 piece up to 23 kg. Power banks and lithium batteries must remain in cabin baggage only.</p>
                </div>
              </div>
            )}
          </div>

          {/* 3. Airport & Terminal Information */}
          <div className="bg-[#F7F5EF] rounded-xl border border-[#E8E0D2] overflow-hidden">
            <button
              onClick={() => setExpandedAirportInfo((prev) => !prev)}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#E8E0D2]/40 transition cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <Building className="w-5 h-5 text-[#C4A46A]" />
                <span className="font-serif font-bold text-[#183C32] text-sm">
                  Airport Terminal Guidance & Check-in Lead Times
                </span>
              </div>
              {expandedAirportInfo ? <ChevronUp className="w-4 h-4 text-[#183C32]" /> : <ChevronDown className="w-4 h-4 text-[#183C32]" />}
            </button>
            {expandedAirportInfo && (
              <div className="px-5 pb-5 pt-1 text-xs text-[#262824]/80 border-t border-[#E8E0D2]/60 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <strong className="text-[#183C32] block font-semibold mb-1">Check-in Windows:</strong>
                  <p>Arrive 3 hours before international flights and 2 hours before domestic flights. Online boarding pass barcode accepted at e-gates.</p>
                </div>
                <div>
                  <strong className="text-[#183C32] block font-semibold mb-1">Ground Transfers:</strong>
                  <p>Direct airport rail link departs every 10–15 minutes connecting directly to the central metro terminal.</p>
                </div>
              </div>
            )}
          </div>

          {/* 4. Safety Precautions & Local Scams */}
          <div className="bg-[#F7F5EF] rounded-xl border border-[#E8E0D2] overflow-hidden">
            <button
              onClick={() => setExpandedSafety((prev) => !prev)}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#E8E0D2]/40 transition cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <AlertTriangle className="w-5 h-5 text-[#C4A46A]" />
                <span className="font-serif font-bold text-[#183C32] text-sm">
                  Safety Precautions & Tourist Scams to Avoid
                </span>
              </div>
              {expandedSafety ? <ChevronUp className="w-4 h-4 text-[#183C32]" /> : <ChevronDown className="w-4 h-4 text-[#183C32]" />}
            </button>
            {expandedSafety && (
              <div className="px-5 pb-5 pt-1 text-xs text-[#262824]/80 border-t border-[#E8E0D2]/60 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <strong className="text-[#183C32] block font-semibold mb-1">Transit Meter Scams:</strong>
                  <p>Never enter unmarked or non-metered taxis outside terminal gates. Insist on prepaid taxi booths or authorized app pickups (Uber / Grab).</p>
                </div>
                <div>
                  <strong className="text-[#183C32] block font-semibold mb-1">Emergency SOS Support:</strong>
                  <p>Emergency Services: 112 / 911 / 100. Tourist Helpline active 24/7 with English and multilingual support.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 9. BOTTOM FIXED/STICKY ACTION BAR (Responsive mobile & desktop) */}
      <footer className="sticky bottom-0 z-40 bg-[#FFFFFF] border-t border-[#E8E0D2] py-3.5 px-4 sm:px-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-center sm:text-left">
            <div className="text-xs text-[#262824]/70">
              Selected Route: <strong className="text-[#183C32]">{selectedOption.name}</strong>
              <span className="hidden md:inline"> · {selectedOption.durationFormatted} ({optRoundtripText(selectedReturnPerson)})</span>
            </div>
            <div className="text-sm sm:text-base font-serif font-bold text-[#183C32]">
              {renderPrice(selectedOneWayPerson)} <span className="text-xs font-sans font-normal text-[#262824]/60">one-way</span>
              {numTravellers > 1 && (
                <span className="text-xs font-semibold text-[#C4A46A] ml-2">
                  ({renderPrice(selectedOneWayGroup)} total for {numTravellers})
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2.5 w-full sm:w-auto">
            <button
              onClick={() => setIsFullTripCostModalOpen(true)}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-[#183C32] hover:bg-[#204e41] text-[#F7F5EF] text-xs font-bold flex items-center justify-center space-x-2 transition cursor-pointer shadow-md"
            >
              <DollarSign className="w-4 h-4 text-[#C4A46A]" />
              <span>Calculate Complete Trip Cost</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-[#F7F5EF] hover:bg-[#E8E0D2] text-[#183C32] text-xs font-semibold transition cursor-pointer border border-[#E8E0D2]"
            >
              Close
            </button>
          </div>
        </div>
      </footer>

      {/* 10. FULL-SCREEN COMPLETE TRIP COST CALCULATOR MODAL */}
      {isFullTripCostModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#183C32]/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in">
          <div className="relative w-full max-w-4xl bg-[#FFFFFF] rounded-2xl border border-[#E8E0D2] shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col text-[#262824]">
            {/* Modal Header */}
            <div className="bg-[#183C32] text-[#F7F5EF] p-5 border-b border-[#C4A46A]/20 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C4A46A] block">
                  Comprehensive Financial Planning
                </span>
                <h3 className="text-xl font-serif font-bold text-[#F7F5EF]">
                  Complete Trip Cost Calculator: {currentDestination.name}
                </h3>
              </div>
              <button
                onClick={() => setIsFullTripCostModalOpen(false)}
                className="p-2 rounded-full hover:bg-white/10 text-[#F7F5EF] transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-6 text-xs flex-1 bg-white">
              {/* Trip Parameters Adjuster */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#F7F5EF] p-4 rounded-xl border border-[#E8E0D2]">
                <div>
                  <label className="text-[11px] font-bold text-[#183C32] uppercase tracking-wider block mb-1">
                    Trip Duration (Days)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={tripCalcNumDays}
                    onChange={(e) => setTripCalcNumDays(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full px-3 py-2 bg-white text-xs font-semibold text-[#183C32] rounded-lg border border-[#E8E0D2]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#183C32] uppercase tracking-wider block mb-1">
                    Traveller Count
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={numTravellers}
                    onChange={(e) => setNumTravellers(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full px-3 py-2 bg-white text-xs font-semibold text-[#183C32] rounded-lg border border-[#E8E0D2]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#183C32] uppercase tracking-wider block mb-1">
                    Style Tier
                  </label>
                  <select
                    value={travelTier}
                    onChange={(e) => setTravelTier(e.target.value as any)}
                    className="w-full px-3 py-2 bg-white text-xs font-semibold text-[#183C32] rounded-lg border border-[#E8E0D2] cursor-pointer"
                  >
                    <option value="budget">Value / Backpacker</option>
                    <option value="standard">Standard Boutique</option>
                    <option value="luxury">Luxury 5-Star</option>
                  </select>
                </div>
              </div>

              {/* Itemized Budget Breakdown Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="p-3.5 bg-[#F7F5EF] rounded-xl border border-[#E8E0D2]">
                  <span className="text-[10px] uppercase font-bold text-[#C4A46A] block">
                    Roundtrip Transport Total
                  </span>
                  <strong className="text-base font-serif font-bold text-[#183C32] block mt-0.5">
                    {renderPrice(completeTripCalculations.transportTotal)}
                  </strong>
                  <span className="text-[10px] text-[#262824]/60">
                    {numTravellers} travellers · {selectedOption.name}
                  </span>
                </div>

                <div className="p-3.5 bg-[#F7F5EF] rounded-xl border border-[#E8E0D2]">
                  <span className="text-[10px] uppercase font-bold text-[#C4A46A] block">
                    Lodging ({tripCalcNumDays} Nights)
                  </span>
                  <strong className="text-base font-serif font-bold text-[#183C32] block mt-0.5">
                    {renderPrice(completeTripCalculations.lodgingTotal)}
                  </strong>
                  <span className="text-[10px] text-[#262824]/60">
                    {Math.ceil(numTravellers / 2)} room(s) · {travelTier} category
                  </span>
                </div>

                <div className="p-3.5 bg-[#F7F5EF] rounded-xl border border-[#E8E0D2]">
                  <span className="text-[10px] uppercase font-bold text-[#C4A46A] block">
                    Dining & Food ({tripCalcNumDays} Days)
                  </span>
                  <strong className="text-base font-serif font-bold text-[#183C32] block mt-0.5">
                    {renderPrice(completeTripCalculations.foodTotal)}
                  </strong>
                  <span className="text-[10px] text-[#262824]/60">
                    Authentic regional culinary experiences
                  </span>
                </div>

                <div className="p-3.5 bg-[#F7F5EF] rounded-xl border border-[#E8E0D2]">
                  <span className="text-[10px] uppercase font-bold text-[#C4A46A] block">
                    Attraction Tickets
                  </span>
                  <strong className="text-base font-serif font-bold text-[#183C32] block mt-0.5">
                    {renderPrice(completeTripCalculations.ticketsTotal)}
                  </strong>
                  <span className="text-[10px] text-[#262824]/60">
                    Monument admissions for {numTravellers}
                  </span>
                </div>

                <div className="p-3.5 bg-[#F7F5EF] rounded-xl border border-[#E8E0D2]">
                  <span className="text-[10px] uppercase font-bold text-[#C4A46A] block">
                    Local Transit & Shuttles
                  </span>
                  <strong className="text-base font-serif font-bold text-[#183C32] block mt-0.5">
                    {renderPrice(completeTripCalculations.localTransit)}
                  </strong>
                  <span className="text-[10px] text-[#262824]/60">
                    City cabs, metro & auto rickshaws
                  </span>
                </div>

                <div className="p-3.5 bg-[#F7F5EF] rounded-xl border border-[#E8E0D2]">
                  <span className="text-[10px] uppercase font-bold text-[#C4A46A] block">
                    Emergency Reserve (10%)
                  </span>
                  <strong className="text-base font-serif font-bold text-[#183C32] block mt-0.5">
                    {renderPrice(completeTripCalculations.emergencyBuffer)}
                  </strong>
                  <span className="text-[10px] text-[#262824]/60">
                    Safety contingency funds
                  </span>
                </div>
              </div>

              {/* Total Summary Banner */}
              <div className="bg-[#183C32] text-[#F7F5EF] p-5 rounded-xl border border-[#C4A46A]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#C4A46A] tracking-wider block">
                    Estimated Complete Trip Budget
                  </span>
                  <div className="text-2xl sm:text-3xl font-serif font-bold text-[#F7F5EF] mt-0.5">
                    {renderPrice(completeTripCalculations.grandTotalUSD)}
                  </div>
                  <span className="text-xs text-[#E8E0D2]/80">
                    Includes outbound + return transport, accommodation, meals, entry fees & reserve
                  </span>
                </div>

                <div className="text-left sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-[#C4A46A]/20">
                  <div className="text-xs text-[#E8E0D2]/70">Per-Person Budget:</div>
                  <div className="text-lg font-bold text-[#C4A46A]">
                    {renderPrice(completeTripCalculations.perPersonUSD)}
                  </div>
                  <div className="text-[11px] text-[#E8E0D2]/60">
                    Avg. {renderPrice(completeTripCalculations.dailyAveragePerPersonUSD)} / day per person
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-[#F7F5EF] p-4 border-t border-[#E8E0D2] flex justify-end space-x-3">
              <button
                onClick={() => setIsFullTripCostModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-[#183C32] hover:bg-[#204e41] text-[#F7F5EF] text-xs font-semibold transition cursor-pointer shadow-sm"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function optRoundtripText(retCost: number): string {
  return `Est. roundtrip ~$${retCost}`;
}
