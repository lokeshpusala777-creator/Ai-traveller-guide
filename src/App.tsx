/**
 * WANDERGUIDE — THE WORLD'S ULTIMATE TRAVEL COMPANION
 * Global Edition 3.0
 */

import React, { useState, useEffect } from 'react';
import { COUNTRIES } from './data/countries';
import { DESTINATIONS } from './data/destinations';
import { HOTELS } from './data/accommodations';
import { FOOD_ITEMS, RESTAURANTS } from './data/foods';
import { RENTAL_VEHICLES } from './data/rentals';
import { Country, Destination, UserPreferences } from './types/travel';
import { fetchExchangeRates, fetchLiveWeather, WeatherData } from './services/api';

// Components
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CountryGrid } from './components/CountryGrid';
import { CountryModal } from './components/CountryModal';
import { DestinationCard } from './components/DestinationCard';
import { FullScreenDestinationPage } from './components/FullScreenDestinationPage';
import { FullScreenJourneyPage } from './components/FullScreenJourneyPage';
import { TripCostCalculatorModal } from './components/TripCostCalculatorModal';
import { InteractiveMapModal } from './components/InteractiveMapModal';
import { MultiDayPlannerModal } from './components/MultiDayPlannerModal';
import { WanderAIChatModal } from './components/WanderAIChatModal';
import { AccommodationsSection } from './components/AccommodationsSection';
import { FoodSection } from './components/FoodSection';
import { RentalsSection } from './components/RentalsSection';
import { VisaAssistantModal } from './components/VisaAssistantModal';
import { EmergencySOSModal } from './components/EmergencySOSModal';
import { PackingChecklistModal } from './components/PackingChecklistModal';
import { UserDashboardModal } from './components/UserDashboardModal';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { Footer } from './components/Footer';

// Icons
import {
  Compass,
  Sparkles,
  MapPin,
  Calendar,
  ShieldAlert,
  ArrowRight,
  Filter,
  CheckCircle2,
  TrendingUp,
  CloudSun,
} from 'lucide-react';

export default function App() {
  // Global Currency & Rates
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({ USD: 1.0 });

  // Search & Category Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Active Modals State
  const [activeCountry, setActiveCountry] = useState<Country | null>(null);
  const [activeDestination, setActiveDestination] = useState<Destination | null>(null);
  const [isJourneyCalculatorOpen, setIsJourneyCalculatorOpen] = useState(false);
  const [journeyOriginCity, setJourneyOriginCity] = useState('New Delhi, India');
  const [journeyTargetDestination, setJourneyTargetDestination] = useState<Destination | null>(
    DESTINATIONS[0]
  );
  const [isTripBudgetOpen, setIsTripBudgetOpen] = useState(false);
  const [budgetSelectedTransport, setBudgetSelectedTransport] = useState<any>(undefined);

  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isPlannerOpen, setIsPlannerOpen] = useState(false);
  const [isWanderAIOpen, setIsWanderAIOpen] = useState(false);
  const [isVisaModalOpen, setIsVisaModalOpen] = useState(false);
  const [isSOSOpen, setIsSOSOpen] = useState(false);
  const [isPackingOpen, setIsPackingOpen] = useState(false);
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // User Preferences & Saved Items
  const [userPreferences, setUserPreferences] = useState<UserPreferences>(() => {
    const saved = localStorage.getItem('wanderguide_prefs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return {
      homeCity: 'New Delhi',
      homeCountry: 'India',
      homeCoords: { lat: 28.6139, lng: 77.2090 },
      nationality: 'India',
      preferredCurrency: 'USD',
      language: 'English',
      savedDestinationIds: ['taj-mahal-india', 'mount-fuji-japan'],
      savedTripIds: [],
      customExpenses: [],
    };
  });

  const [savedTrips, setSavedTrips] = useState<any[]>(() => {
    const saved = localStorage.getItem('wanderguide_trips');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [];
  });

  // Weather state
  const [heroWeather, setHeroWeather] = useState<WeatherData | null>(null);

  // Fetch rates and weather on mount
  useEffect(() => {
    fetchExchangeRates().then((rates) => {
      if (rates && Object.keys(rates).length > 0) {
        setExchangeRates(rates);
      }
    });

    // Default hero weather for Agra (Taj Mahal)
    fetchLiveWeather(27.1751, 78.0421).then((data) => {
      if (data) setHeroWeather(data);
    });
  }, []);

  // Save preferences to localStorage
  useEffect(() => {
    localStorage.setItem('wanderguide_prefs', JSON.stringify(userPreferences));
  }, [userPreferences]);

  // Save trips to localStorage
  useEffect(() => {
    localStorage.setItem('wanderguide_trips', JSON.stringify(savedTrips));
  }, [savedTrips]);

  const currentRate = exchangeRates[selectedCurrency] || 1.0;

  // Toggle Save Destination
  const handleToggleSave = (destId: string) => {
    setUserPreferences((prev) => {
      const isSaved = prev.savedDestinationIds.includes(destId);
      const newSaved = isSaved
        ? prev.savedDestinationIds.filter((id) => id !== destId)
        : [...prev.savedDestinationIds, destId];
      return { ...prev, savedDestinationIds: newSaved };
    });
  };

  // Launch Journey Calculator from anywhere
  const handleLaunchJourney = (origin: string, destId: string) => {
    const dest = DESTINATIONS.find((d) => d.id === destId) || DESTINATIONS[0];
    setJourneyOriginCity(origin || userPreferences.homeCity || 'New Delhi, India');
    setJourneyTargetDestination(dest);
    setIsJourneyCalculatorOpen(true);
  };

  // Open Trip Budget from Journey Option
  const handleOpenTripBudget = (dest: Destination, transportOption: any) => {
    setJourneyTargetDestination(dest);
    setBudgetSelectedTransport(transportOption);
    setIsJourneyCalculatorOpen(false);
    setIsTripBudgetOpen(true);
  };

  // Surprise Me Discovery Action
  const handleSurpriseMe = () => {
    const randomDest = DESTINATIONS[Math.floor(Math.random() * DESTINATIONS.length)];
    setActiveDestination(randomDest);
  };

  // Filtered Destinations
  const filteredDestinations = DESTINATIONS.filter((d) => {
    // 1. Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        d.name.toLowerCase().includes(q) ||
        d.countryName.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.shortIntro.toLowerCase().includes(q);
      if (!matchesSearch) return false;
    }

    // 2. Category Filter
    if (selectedCategory !== 'all') {
      const matchesCat =
        d.category.toLowerCase().includes(selectedCategory.toLowerCase()) ||
        selectedCategory.toLowerCase().includes(d.category.toLowerCase());
      if (!matchesCat) return false;
    }

    return true;
  });

  const savedDestinationsList = DESTINATIONS.filter((d) =>
    userPreferences.savedDestinationIds.includes(d.id)
  );

  // Full-Screen Dedicated Doorstep Journey Engine 2.0
  if (isJourneyCalculatorOpen && journeyTargetDestination) {
    return (
      <FullScreenJourneyPage
        destination={journeyTargetDestination}
        allDestinations={DESTINATIONS}
        originCity={journeyOriginCity}
        onClose={() => setIsJourneyCalculatorOpen(false)}
        onSelectDestination={(dest) => setJourneyTargetDestination(dest)}
        onOpenTripBudget={handleOpenTripBudget}
        selectedCurrency={selectedCurrency}
        onCurrencyChange={setSelectedCurrency}
        currencyRate={currentRate}
      />
    );
  }

  // Full-Screen Immersive Destination Experience
  if (activeDestination) {
    return (
      <FullScreenDestinationPage
        destination={activeDestination}
        hotels={HOTELS}
        foods={FOOD_ITEMS}
        rentals={RENTAL_VEHICLES}
        onBack={() => setActiveDestination(null)}
        onLaunchJourneyCalculator={(dest) => {
          setJourneyTargetDestination(dest);
          setIsJourneyCalculatorOpen(true);
        }}
        onOpenTripBudget={handleOpenTripBudget}
        onOpenTripPlanner={() => setIsPlannerOpen(true)}
        onOpenWanderAI={() => setIsWanderAIOpen(true)}
        isSaved={userPreferences.savedDestinationIds.includes(activeDestination.id)}
        onToggleSave={handleToggleSave}
        selectedCurrency={selectedCurrency}
        currencyRate={currentRate}
        userPreferences={userPreferences}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5EF] text-[#262824] flex flex-col font-sans selection:bg-[#C4A46A]/30 selection:text-[#183C32]">
      {/* 1. Global Navigation Bar */}
      <Navbar
        countries={COUNTRIES}
        selectedCurrency={selectedCurrency}
        onCurrencyChange={setSelectedCurrency}
        savedCount={userPreferences.savedDestinationIds.length}
        onOpenWanderAI={() => setIsWanderAIOpen(true)}
        onOpenTripPlanner={() => setIsPlannerOpen(true)}
        onOpenMap={() => setIsMapOpen(true)}
        onOpenSOS={() => setIsSOSOpen(true)}
        onOpenVisaAssistant={() => setIsVisaModalOpen(true)}
        onOpenPackingChecklist={() => setIsPackingOpen(true)}
        onOpenUserDashboard={() => setIsDashboardOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onSearchChange={setSearchQuery}
        searchQuery={searchQuery}
      />

      {/* 2. Hero Section with Journey Finder */}
      <HeroSection
        countries={COUNTRIES}
        destinations={DESTINATIONS}
        onLaunchJourneyCalculator={handleLaunchJourney}
        onSelectCategory={setSelectedCategory}
        selectedCategory={selectedCategory}
        onSurpriseMe={handleSurpriseMe}
        onOpenWanderAI={() => setIsWanderAIOpen(true)}
      />

      {/* 3. Live Weather & Platform Status Ticker (Luxury dignified bar) */}
      <div className="bg-[#183C32] text-[#E8E0D2] border-y border-[#C4A46A]/20 py-2.5 px-4 shadow-inner">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between text-xs text-[#E8E0D2] gap-2">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="text-[#F7F5EF] font-semibold">Live Intel:</span>
            <span>All 30 national borders open · Verified visa policies & live meteorological feeds active</span>
          </div>

          {heroWeather && (
            <div className="flex items-center space-x-2 text-[11px] text-[#E8E0D2]">
              <CloudSun className="w-3.5 h-3.5 text-[#C4A46A]" />
              <span>
                Agra, India: <strong className="text-[#F7F5EF]">{heroWeather.current.temperature_2m}°C</strong> · Feels like {heroWeather.current.apparent_temperature}°C · {heroWeather.current.relative_humidity_2m}% humidity
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 4. Trending Verified Destinations Grid */}
      <section id="destinations" className="py-16 bg-[#F7F5EF] border-b border-[#E8E0D2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-4 border-b border-[#E8E0D2] gap-4">
            <div>
              <div className="inline-flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-[#C4A46A] mb-1">
                <Compass className="w-3.5 h-3.5" />
                <span>Verified Attraction Catalog</span>
              </div>
              <h2 className="text-3xl font-serif font-bold text-[#183C32] tracking-tight">
                Trending World Destinations
              </h2>
              <p className="text-sm text-[#262824]/75 mt-1 font-light">
                Every location verified with physical address, GPS coordinates, entry fees, and safety warnings.
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsMapOpen(true)}
                className="px-3.5 py-2 rounded-lg bg-white hover:bg-[#E8E0D2] text-[#183C32] font-semibold text-xs border border-[#E8E0D2] flex items-center space-x-1.5 transition cursor-pointer shadow-sm"
              >
                <MapPin className="w-3.5 h-3.5 text-[#C4A46A]" />
                <span>View on World Map</span>
              </button>
            </div>
          </div>

          {/* Grid */}
          {filteredDestinations.length === 0 ? (
            <div className="text-center py-16 text-[#262824]/60">
              <Compass className="w-12 h-12 mx-auto mb-3 opacity-30 animate-spin-slow" />
              <p className="text-base text-[#183C32] font-serif font-bold">No destinations match your search or category filter.</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="mt-3 px-4 py-2 bg-[#183C32] text-[#F7F5EF] font-semibold rounded-lg text-xs"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDestinations.map((dest) => (
                <DestinationCard
                  key={dest.id}
                  destination={dest}
                  onSelect={(d) => setActiveDestination(d)}
                  onCalculateJourney={(d) => {
                    setJourneyTargetDestination(d);
                    setIsJourneyCalculatorOpen(true);
                  }}
                  isSaved={userPreferences.savedDestinationIds.includes(dest.id)}
                  onToggleSave={handleToggleSave}
                  selectedCurrency={selectedCurrency}
                  currencyRate={currentRate}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Explore 30 Countries Grid */}
      <CountryGrid
        countries={COUNTRIES}
        onSelectCountry={(country) => setActiveCountry(country)}
        selectedCategory={selectedCategory}
      />

      {/* 6. Curated Accommodations Section */}
      <AccommodationsSection
        hotels={HOTELS}
        selectedCurrency={selectedCurrency}
        currencyRate={currentRate}
      />

      {/* 7. Local Food & Restaurant Discovery Section */}
      <FoodSection
        foods={FOOD_ITEMS}
        restaurants={RESTAURANTS}
        selectedCurrency={selectedCurrency}
        currencyRate={currentRate}
      />

      {/* 8. Bike, Scooter & Car Rentals Section */}
      <RentalsSection
        rentals={RENTAL_VEHICLES}
        selectedCurrency={selectedCurrency}
        currencyRate={currentRate}
      />

      {/* 9. Interactive Modals */}

      {/* Country Modal */}
      {activeCountry && (
        <CountryModal
          country={activeCountry}
          destinations={DESTINATIONS}
          onClose={() => setActiveCountry(null)}
          onSelectDestination={(dest) => setActiveDestination(dest)}
        />
      )}


      {/* Complete Trip Cost Calculator Modal ("Can I Afford This Trip?") */}
      {isTripBudgetOpen && (
        <TripCostCalculatorModal
          destination={journeyTargetDestination}
          initialTransport={budgetSelectedTransport}
          onClose={() => setIsTripBudgetOpen(false)}
          selectedCurrency={selectedCurrency}
          currencyRate={currentRate}
        />
      )}

      {/* Interactive World Map Modal */}
      {isMapOpen && (
        <InteractiveMapModal
          destinations={DESTINATIONS}
          hotels={HOTELS}
          restaurants={RESTAURANTS}
          rentals={RENTAL_VEHICLES}
          onClose={() => setIsMapOpen(false)}
          onSelectDestination={(dest) => setActiveDestination(dest)}
        />
      )}

      {/* Multi-Day Trip Planner Modal */}
      {isPlannerOpen && (
        <MultiDayPlannerModal
          destinations={DESTINATIONS}
          onClose={() => setIsPlannerOpen(false)}
          onSaveItinerary={(trip) => {
            setSavedTrips((prev) => [trip, ...prev]);
          }}
          selectedCurrency={selectedCurrency}
        />
      )}

      {/* Wander AI Chat Modal */}
      {isWanderAIOpen && (
        <WanderAIChatModal
          onClose={() => setIsWanderAIOpen(false)}
          userPreferences={userPreferences}
          selectedCurrency={selectedCurrency}
        />
      )}

      {/* Visa Assistant Modal */}
      {isVisaModalOpen && (
        <VisaAssistantModal
          countries={COUNTRIES}
          onClose={() => setIsVisaModalOpen(false)}
        />
      )}

      {/* Emergency SOS Directory Modal */}
      {isSOSOpen && (
        <EmergencySOSModal
          countries={COUNTRIES}
          onClose={() => setIsSOSOpen(false)}
        />
      )}

      {/* Packing Checklist Modal */}
      {isPackingOpen && (
        <PackingChecklistModal
          onClose={() => setIsPackingOpen(false)}
        />
      )}

      {/* User Dashboard Modal */}
      {isDashboardOpen && (
        <UserDashboardModal
          preferences={userPreferences}
          onUpdatePreferences={(updated) => setUserPreferences((prev) => ({ ...prev, ...updated }))}
          savedDestinations={savedDestinationsList}
          onRemoveSavedDestination={handleToggleSave}
          savedTrips={savedTrips}
          onRemoveTrip={(idx) => setSavedTrips((prev) => prev.filter((_, i) => i !== idx))}
          onClose={() => setIsDashboardOpen(false)}
          selectedCurrency={selectedCurrency}
        />
      )}

      {/* Admin Dashboard Modal */}
      {isAdminOpen && (
        <AdminDashboardModal
          countries={COUNTRIES}
          destinations={DESTINATIONS}
          onClose={() => setIsAdminOpen(false)}
        />
      )}

      {/* 10. Global Footer */}
      <Footer
        onOpenSOS={() => setIsSOSOpen(true)}
        onOpenVisaAssistant={() => setIsVisaModalOpen(true)}
        onOpenTripPlanner={() => setIsPlannerOpen(true)}
        onOpenWanderAI={() => setIsWanderAIOpen(true)}
      />
    </div>
  );
}
