import React, { useState, useMemo } from 'react';
import { Destination, UserPreferences } from '../types/travel';
import {
  X,
  User,
  MapPin,
  Bookmark,
  Calendar,
  DollarSign,
  Plus,
  Trash2,
  Shield,
  Save,
  CheckCircle2,
  TrendingUp,
  BarChart3,
  Flame,
  ArrowUpRight,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  Cell,
} from 'recharts';

interface UserDashboardModalProps {
  preferences: UserPreferences;
  onUpdatePreferences: (updated: Partial<UserPreferences>) => void;
  savedDestinations: Destination[];
  onRemoveSavedDestination: (id: string) => void;
  savedTrips: any[];
  onRemoveTrip: (index: number) => void;
  onClose: () => void;
  selectedCurrency: string;
}

export const UserDashboardModal: React.FC<UserDashboardModalProps> = ({
  preferences,
  onUpdatePreferences,
  savedDestinations,
  onRemoveSavedDestination,
  savedTrips,
  onRemoveTrip,
  onClose,
  selectedCurrency,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'saved' | 'trips' | 'expenses' | 'trends'>('trends');
  const [trendView, setTrendView] = useState<'ranking' | 'growth'>('ranking');
  const [selectedRegionFilter, setSelectedRegionFilter] = useState<'All' | 'Asia' | 'Europe' | 'Americas' | 'Other'>('All');

  // Form states
  const [homeCity, setHomeCity] = useState(preferences.homeCity || 'New Delhi');
  const [homeCountry, setHomeCountry] = useState(preferences.homeCountry || 'India');
  const [nationality, setNationality] = useState(preferences.nationality || 'Indian');
  const [profileSaved, setProfileSaved] = useState(false);

  // Expense tracker state
  const [expenses, setExpenses] = useState(
    preferences.customExpenses || [
      { id: '1', category: 'Flights', description: 'Round-trip flight booking', amount: 480, date: '2026-11-01' },
      { id: '2', category: 'Hotels', description: 'Boutique hotel 4 nights', amount: 360, date: '2026-11-03' },
      { id: '3', category: 'Food', description: 'Local ramen & sushi dining', amount: 85, date: '2026-11-05' },
    ]
  );
  const [newExpDesc, setNewExpDesc] = useState('');
  const [newExpAmount, setNewExpAmount] = useState('');
  const [newExpCategory, setNewExpCategory] = useState('Transport');

  // Popularity trends baseline across WanderGuide community itineraries
  const baseCommunityTrends = [
    {
      id: 'kyoto-tokyo',
      name: 'Kyoto & Tokyo',
      country: 'Japan',
      region: 'Asia',
      savedCount: 3420,
      growthRate: '+38%',
      avgDays: 7.2,
      avgSpendUSD: 1450,
      trendRank: 1,
      tag: 'Global #1',
    },
    {
      id: 'taj-mahal-agra',
      name: 'Taj Mahal & Agra',
      country: 'India',
      region: 'Asia',
      savedCount: 2980,
      growthRate: '+29%',
      avgDays: 5.4,
      avgSpendUSD: 420,
      trendRank: 2,
      tag: 'Heritage',
    },
    {
      id: 'swiss-alps',
      name: 'Zermatt & Alps',
      country: 'Switzerland',
      region: 'Europe',
      savedCount: 2650,
      growthRate: '+42%',
      avgDays: 6.0,
      avgSpendUSD: 1980,
      trendRank: 3,
      tag: 'High Growth',
    },
    {
      id: 'rome-amalfi',
      name: 'Rome & Amalfi',
      country: 'Italy',
      region: 'Europe',
      savedCount: 2340,
      growthRate: '+24%',
      avgDays: 6.8,
      avgSpendUSD: 1620,
      trendRank: 4,
      tag: 'Romantic',
    },
    {
      id: 'paris-france',
      name: 'Paris & Louvre',
      country: 'France',
      region: 'Europe',
      savedCount: 2120,
      growthRate: '+19%',
      avgDays: 5.5,
      avgSpendUSD: 1750,
      trendRank: 5,
      tag: 'Classic',
    },
    {
      id: 'santorini-greece',
      name: 'Santorini & Oia',
      country: 'Greece',
      region: 'Europe',
      savedCount: 1950,
      growthRate: '+31%',
      avgDays: 4.8,
      avgSpendUSD: 1380,
      trendRank: 6,
      tag: 'Island Scenic',
    },
    {
      id: 'bali-ubud',
      name: 'Bali & Ubud',
      country: 'Indonesia',
      region: 'Asia',
      savedCount: 1840,
      growthRate: '+22%',
      avgDays: 8.0,
      avgSpendUSD: 720,
      trendRank: 7,
      tag: 'Tropical Culture',
    },
    {
      id: 'grand-canyon',
      name: 'Grand Canyon South',
      country: 'United States',
      region: 'Americas',
      savedCount: 1690,
      growthRate: '+16%',
      avgDays: 4.2,
      avgSpendUSD: 1100,
      trendRank: 8,
      tag: 'Wilderness',
    },
    {
      id: 'banff-canada',
      name: 'Banff & Lake Louise',
      country: 'Canada',
      region: 'Americas',
      savedCount: 1540,
      growthRate: '+34%',
      avgDays: 5.6,
      avgSpendUSD: 1580,
      trendRank: 9,
      tag: 'Alpine Lakes',
    },
    {
      id: 'cappadocia-turkey',
      name: 'Cappadocia Balloons',
      country: 'Turkey',
      region: 'Other',
      savedCount: 1420,
      growthRate: '+27%',
      avgDays: 3.8,
      avgSpendUSD: 680,
      trendRank: 10,
      tag: 'Bucket List',
    },
  ];

  // Merge community trends with user's saved destinations and itineraries
  const popularityData = useMemo(() => {
    const userSavedNames = [
      ...savedDestinations.map((d) => d.name.toLowerCase()),
      ...savedTrips.map((t) => (t.title || '').toLowerCase()),
    ];

    return baseCommunityTrends.map((item) => {
      const isSavedByUser = userSavedNames.some(
        (name) =>
          name.includes(item.country.toLowerCase()) ||
          name.includes(item.name.toLowerCase()) ||
          item.name.toLowerCase().split('&').some((part) => name.includes(part.trim()))
      );

      return {
        ...item,
        isUserSaved: isSavedByUser,
        displaySaved: item.savedCount + (isSavedByUser ? 1 : 0),
      };
    });
  }, [savedDestinations, savedTrips]);

  // Filtered by selected region
  const filteredPopularityData = useMemo(() => {
    if (selectedRegionFilter === 'All') return popularityData;
    return popularityData.filter((item) => item.region === selectedRegionFilter);
  }, [popularityData, selectedRegionFilter]);

  // Trajectory data for 6-month growth
  const monthlyTrajectory = [
    { month: 'Jun', 'Kyoto & Tokyo': 2100, 'Taj Mahal & Agra': 2200, 'Zermatt & Alps': 1400 },
    { month: 'Jul', 'Kyoto & Tokyo': 2400, 'Taj Mahal & Agra': 2350, 'Zermatt & Alps': 1750 },
    { month: 'Aug', 'Kyoto & Tokyo': 2650, 'Taj Mahal & Agra': 2480, 'Zermatt & Alps': 2050 },
    { month: 'Sep', 'Kyoto & Tokyo': 2890, 'Taj Mahal & Agra': 2650, 'Zermatt & Alps': 2280 },
    { month: 'Oct', 'Kyoto & Tokyo': 3150, 'Taj Mahal & Agra': 2820, 'Zermatt & Alps': 2480 },
    { month: 'Nov', 'Kyoto & Tokyo': 3420, 'Taj Mahal & Agra': 2980, 'Zermatt & Alps': 2650 },
  ];

  const userTrendingMatches = popularityData.filter((d) => d.isUserSaved);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePreferences({
      homeCity,
      homeCountry,
      nationality,
      customExpenses: expenses,
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const handleAddExpense = () => {
    if (!newExpDesc || !newExpAmount) return;
    const item = {
      id: Date.now().toString(),
      category: newExpCategory,
      description: newExpDesc,
      amount: parseFloat(newExpAmount),
      date: new Date().toISOString().split('T')[0],
    };
    const updated = [item, ...expenses];
    setExpenses(updated);
    onUpdatePreferences({ customExpenses: updated });
    setNewExpDesc('');
    setNewExpAmount('');
  };

  const handleRemoveExpense = (id: string) => {
    const updated = expenses.filter((e) => e.id !== id);
    setExpenses(updated);
    onUpdatePreferences({ customExpenses: updated });
  };

  const totalSpent = expenses.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#183C32]/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="relative w-full max-w-4xl bg-[#FFFFFF] border border-[#E8E0D2] rounded-2xl shadow-2xl overflow-hidden my-6 max-h-[90vh] flex flex-col text-[#262824]">
        {/* Header (Forest Green with Champagne Gold Accent) */}
        <div className="bg-[#183C32] p-5 sm:p-6 border-b border-[#C4A46A]/20 flex items-center justify-between text-[#F7F5EF]">
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#C4A46A]/20 border border-[#C4A46A]/40 flex items-center justify-center text-[#C4A46A] shadow-sm">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-[#C4A46A]/20 text-[#C4A46A] border border-[#C4A46A]/30">
                  Account Hub
                </span>
                <span className="text-xs text-[#E8E0D2]/70">Personal Travel Intelligence</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#F7F5EF] font-serif tracking-tight mt-0.5">
                My WanderGuide Dashboard
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-[#E8E0D2] hover:text-[#F7F5EF] transition cursor-pointer"
            aria-label="Close dashboard"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs (Warm Ivory Bar) */}
        <div className="bg-[#F7F5EF] px-6 border-b border-[#E8E0D2] flex space-x-4 text-xs font-bold overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('trends')}
            className={`py-3.5 border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'trends'
                ? 'border-[#183C32] text-[#183C32]'
                : 'border-transparent text-[#262824]/60 hover:text-[#183C32]'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-[#C4A46A]" />
            <span>Popularity Trends</span>
            <span className="px-1.5 py-0.5 rounded-full bg-[#183C32] text-[#F7F5EF] text-[10px]">
              Live
            </span>
          </button>
          <button
            onClick={() => setActiveTab('saved')}
            className={`py-3.5 border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'saved'
                ? 'border-[#183C32] text-[#183C32]'
                : 'border-transparent text-[#262824]/60 hover:text-[#183C32]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5 text-[#C4A46A]" />
            <span>Saved Places</span>
            <span className="px-1.5 py-0.5 rounded-full bg-[#E8E0D2] text-[#183C32] text-[10px]">
              {savedDestinations.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('trips')}
            className={`py-3.5 border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'trips'
                ? 'border-[#183C32] text-[#183C32]'
                : 'border-transparent text-[#262824]/60 hover:text-[#183C32]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 text-[#C4A46A]" />
            <span>Saved Itineraries</span>
            <span className="px-1.5 py-0.5 rounded-full bg-[#E8E0D2] text-[#183C32] text-[10px]">
              {savedTrips.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('expenses')}
            className={`py-3.5 border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'expenses'
                ? 'border-[#183C32] text-[#183C32]'
                : 'border-transparent text-[#262824]/60 hover:text-[#183C32]'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5 text-[#C4A46A]" />
            <span>Expense Tracker</span>
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`py-3.5 border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'profile'
                ? 'border-[#183C32] text-[#183C32]'
                : 'border-transparent text-[#262824]/60 hover:text-[#183C32]'
            }`}
          >
            Profile & Settings
          </button>
        </div>

        {/* Scrollable Tab Content (Pure White Content Area) */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1 text-xs sm:text-sm bg-white">
          {/* TAB 1: Profile & Home Location */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-4 max-w-xl">
              <div className="bg-[#F7F5EF] p-5 rounded-2xl border border-[#E8E0D2] space-y-3">
                <span className="font-bold text-[#183C32] block text-xs uppercase tracking-wider">
                  Default Travel Origin Configuration
                </span>
                <p className="text-xs text-[#262824]/75">
                  Setting your default home city enables automatic journey distance and multimodal cost calculations whenever you browse attractions.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="text-[11px] font-bold text-[#183C32] block mb-1">
                      Home City / Town
                    </label>
                    <input
                      type="text"
                      value={homeCity}
                      onChange={(e) => setHomeCity(e.target.value)}
                      className="w-full px-3 py-2 bg-white text-[#262824] rounded-xl border border-[#E8E0D2] text-xs focus:outline-none focus:border-[#C4A46A]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#183C32] block mb-1">
                      Home Country
                    </label>
                    <input
                      type="text"
                      value={homeCountry}
                      onChange={(e) => setHomeCountry(e.target.value)}
                      className="w-full px-3 py-2 bg-white text-[#262824] rounded-xl border border-[#E8E0D2] text-xs focus:outline-none focus:border-[#C4A46A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#183C32] block mb-1">
                    Passport Nationality (for Visa Checkers)
                  </label>
                  <input
                    type="text"
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
                    className="w-full px-3 py-2 bg-white text-[#262824] rounded-xl border border-[#E8E0D2] text-xs focus:outline-none focus:border-[#C4A46A]"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#183C32] hover:bg-[#204e41] text-[#F7F5EF] font-bold text-xs rounded-xl flex items-center space-x-1.5 transition cursor-pointer shadow-sm"
                >
                  <Save className="w-3.5 h-3.5 text-[#C4A46A]" />
                  <span>{profileSaved ? 'Profile Updated!' : 'Save Preferences'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: Saved Destinations */}
          {activeTab === 'saved' && (
            <div className="space-y-4">
              {savedDestinations.length === 0 ? (
                <div className="text-center py-12 text-[#262824]/50">
                  <Bookmark className="w-10 h-10 mx-auto mb-2 opacity-30 text-[#183C32]" />
                  <p className="font-semibold text-[#183C32]">You have not bookmarked any destinations yet.</p>
                  <p className="text-xs mt-1 text-[#262824]/60">
                    Click the bookmark icon on any destination card to save it here for offline reference.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {savedDestinations.map((dest) => (
                    <div
                      key={dest.id}
                      className="p-3.5 bg-[#F7F5EF] rounded-2xl border border-[#E8E0D2] flex space-x-3 items-center justify-between shadow-sm"
                    >
                      <div className="flex space-x-3 items-center min-w-0">
                        <img
                          src={dest.heroImage}
                          alt={dest.name}
                          className="w-14 h-14 rounded-xl object-cover flex-shrink-0 border border-[#E8E0D2]"
                        />
                        <div className="min-w-0">
                          <h4 className="font-bold text-[#183C32] text-xs truncate">{dest.name}</h4>
                          <span className="text-[11px] text-[#C4A46A] font-semibold block">
                            {dest.city}, {dest.countryName}
                          </span>
                          <span className="text-[10px] text-[#262824]/60">{dest.category}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => onRemoveSavedDestination(dest.id)}
                        className="p-2 text-[#262824]/50 hover:text-rose-600 transition cursor-pointer"
                        title="Remove bookmark"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Saved Itineraries */}
          {activeTab === 'trips' && (
            <div className="space-y-4">
              {savedTrips.length === 0 ? (
                <div className="text-center py-12 text-[#262824]/50">
                  <Calendar className="w-10 h-10 mx-auto mb-2 opacity-30 text-[#183C32]" />
                  <p className="font-semibold text-[#183C32]">No saved trips yet.</p>
                  <p className="text-xs mt-1 text-[#262824]/60">
                    Open the Multi-Day Trip Planner to build and save custom day-by-day itineraries.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {savedTrips.map((trip, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-[#F7F5EF] rounded-2xl border border-[#E8E0D2] flex items-center justify-between shadow-sm"
                    >
                      <div>
                        <h4 className="font-bold text-[#183C32] text-sm">{trip.title}</h4>
                        <div className="flex items-center space-x-3 text-xs text-[#262824]/70 mt-1">
                          <span>{trip.days?.length || 3} Days</span>
                          <span>•</span>
                          <span>{trip.travellers || 2} Travellers</span>
                          <span>•</span>
                          <span className="text-[#C4A46A] font-semibold capitalize">{trip.budgetTier}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => onRemoveTrip(idx)}
                        className="p-2 text-[#262824]/50 hover:text-rose-600 transition cursor-pointer"
                        title="Delete itinerary"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: Expense Tracker */}
          {activeTab === 'expenses' && (
            <div className="space-y-4">
              <div className="bg-[#F7F5EF] p-4 rounded-2xl border border-[#E8E0D2] flex justify-between items-center shadow-sm">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#C4A46A] block">
                    Total Tracked Spend
                  </span>
                  <span className="text-2xl font-black text-[#183C32] font-mono">
                    {selectedCurrency} {totalSpent.toLocaleString()}
                  </span>
                </div>
                <span className="text-xs text-[#183C32] font-semibold bg-white px-3 py-1.5 rounded-xl border border-[#E8E0D2]">
                  {expenses.length} Expense Records
                </span>
              </div>

              {/* Add Expense Row */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 bg-[#F7F5EF] p-3 rounded-2xl border border-[#E8E0D2]">
                <input
                  type="text"
                  value={newExpDesc}
                  onChange={(e) => setNewExpDesc(e.target.value)}
                  placeholder="Expense description (e.g. Metro pass)..."
                  className="sm:col-span-2 px-3 py-2 bg-white text-[#262824] rounded-xl border border-[#E8E0D2] text-xs focus:outline-none focus:border-[#C4A46A]"
                />
                <input
                  type="number"
                  value={newExpAmount}
                  onChange={(e) => setNewExpAmount(e.target.value)}
                  placeholder="Amount"
                  className="px-3 py-2 bg-white text-[#262824] rounded-xl border border-[#E8E0D2] text-xs focus:outline-none focus:border-[#C4A46A]"
                />
                <button
                  type="button"
                  onClick={handleAddExpense}
                  className="px-4 py-2 bg-[#183C32] hover:bg-[#204e41] text-[#F7F5EF] font-bold text-xs rounded-xl flex items-center justify-center space-x-1 cursor-pointer transition shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5 text-[#C4A46A]" />
                  <span>Add Spend</span>
                </button>
              </div>

              {/* Expense Table */}
              <div className="space-y-2">
                {expenses.map((exp) => (
                  <div
                    key={exp.id}
                    className="p-3 bg-white rounded-xl border border-[#E8E0D2] flex items-center justify-between text-xs shadow-sm"
                  >
                    <div>
                      <span className="font-bold text-[#183C32] block">{exp.description}</span>
                      <span className="text-[10px] text-[#262824]/60">{exp.date} · {exp.category}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="font-bold text-[#183C32] font-mono text-sm">
                        ${exp.amount.toFixed(2)}
                      </span>
                      <button
                        onClick={() => handleRemoveExpense(exp.id)}
                        className="text-[#262824]/40 hover:text-rose-600 cursor-pointer transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: Popularity Trends Visualization (Recharts Luxury Edition) */}
          {activeTab === 'trends' && (
            <div className="space-y-6">
              {/* Header Banner (Forest Green & Champagne Gold) */}
              <div className="p-4 sm:p-5 bg-[#183C32] text-[#F7F5EF] rounded-2xl border border-[#C4A46A]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-[#C4A46A]/20 border border-[#C4A46A]/40 text-[#C4A46A] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-[#C4A46A]">
                        Community Intelligence
                      </span>
                      <span className="text-[10px] text-[#E8E0D2]/50">·</span>
                      <span className="text-[10px] text-[#E8E0D2] font-semibold">21,340 Itineraries Analyzed</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-[#F7F5EF] font-serif">
                      Global Itinerary Popularity Index
                    </h3>
                    <p className="text-xs text-[#E8E0D2]/80 mt-0.5 max-w-xl">
                      Live visualization showing which destinations are most frequently planned and saved into custom multi-day journeys by WanderGuide travelers.
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 self-start sm:self-auto flex-shrink-0">
                  <span className="text-[11px] font-semibold text-[#E8E0D2]">View Mode:</span>
                  <div className="flex bg-[#225244] p-0.5 rounded-lg border border-[#C4A46A]/20 text-xs">
                    <button
                      onClick={() => setTrendView('ranking')}
                      className={`px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                        trendView === 'ranking'
                          ? 'bg-[#C4A46A] text-[#183C32] font-bold'
                          : 'text-[#E8E0D2] hover:text-[#F7F5EF]'
                      }`}
                    >
                      Top Rankings
                    </button>
                    <button
                      onClick={() => setTrendView('growth')}
                      className={`px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                        trendView === 'growth'
                          ? 'bg-[#C4A46A] text-[#183C32] font-bold'
                          : 'text-[#E8E0D2] hover:text-[#F7F5EF]'
                      }`}
                    >
                      Growth Trend
                    </button>
                  </div>
                </div>
              </div>

              {/* 4 Metric Summary Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3.5 bg-[#F7F5EF] rounded-xl border border-[#E8E0D2] shadow-sm">
                  <div className="flex items-center justify-between text-[#262824]/60 mb-1">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#C4A46A]">#1 Most Planned</span>
                    <Flame className="w-3.5 h-3.5 text-[#C4A46A]" />
                  </div>
                  <div className="text-sm font-bold text-[#183C32] font-serif truncate">Kyoto & Tokyo</div>
                  <div className="text-[11px] text-[#183C32] font-mono mt-0.5">3,420 itineraries (+38%)</div>
                </div>

                <div className="p-3.5 bg-[#F7F5EF] rounded-xl border border-[#E8E0D2] shadow-sm">
                  <div className="flex items-center justify-between text-[#262824]/60 mb-1">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#C4A46A]">Fastest Spiking</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#183C32]" />
                  </div>
                  <div className="text-sm font-bold text-[#183C32] font-serif truncate">Zermatt & Alps</div>
                  <div className="text-[11px] text-[#183C32] font-mono mt-0.5">+42% monthly surge</div>
                </div>

                <div className="p-3.5 bg-[#F7F5EF] rounded-xl border border-[#E8E0D2] shadow-sm">
                  <div className="flex items-center justify-between text-[#262824]/60 mb-1">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#C4A46A]">Avg Plan Length</span>
                    <Calendar className="w-3.5 h-3.5 text-[#183C32]" />
                  </div>
                  <div className="text-sm font-bold text-[#183C32] font-serif">5.8 Days</div>
                  <div className="text-[11px] text-[#262824]/60 mt-0.5">Per community itinerary</div>
                </div>

                <div className="p-3.5 bg-[#F7F5EF] rounded-xl border border-[#E8E0D2] shadow-sm">
                  <div className="flex items-center justify-between text-[#262824]/60 mb-1">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#C4A46A]">Your Alignment</span>
                    <Sparkles className="w-3.5 h-3.5 text-[#C4A46A]" />
                  </div>
                  <div className="text-sm font-bold text-[#183C32] font-serif">
                    {userTrendingMatches.length} / 10
                  </div>
                  <div className="text-[11px] text-[#C4A46A] font-semibold mt-0.5">
                    {userTrendingMatches.length > 0 ? 'Saved in your trips' : 'Add to your trips'}
                  </div>
                </div>
              </div>

              {/* Regional Filter Selector */}
              {trendView === 'ranking' && (
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center space-x-1.5 text-xs">
                    <span className="text-[#262824]/60 text-[11px] font-semibold">Region:</span>
                    {(['All', 'Asia', 'Europe', 'Americas', 'Other'] as const).map((r) => (
                      <button
                        key={r}
                        onClick={() => setSelectedRegionFilter(r)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                          selectedRegionFilter === r
                            ? 'bg-[#183C32] text-[#F7F5EF] font-bold'
                            : 'bg-[#F7F5EF] text-[#262824] hover:bg-[#E8E0D2] border border-[#E8E0D2]'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center space-x-3 text-[11px] text-[#262824]/70">
                    <span className="flex items-center space-x-1.5">
                      <span className="w-2.5 h-2.5 rounded bg-[#183C32]"></span>
                      <span>Community Popularity</span>
                    </span>
                    <span className="flex items-center space-x-1.5">
                      <span className="w-2.5 h-2.5 rounded bg-[#C4A46A]"></span>
                      <span>In Your Saved Itineraries</span>
                    </span>
                  </div>
                </div>
              )}

              {/* Primary Visualization Container */}
              <div className="p-4 sm:p-5 bg-[#F7F5EF] rounded-2xl border border-[#E8E0D2] shadow-sm">
                {trendView === 'ranking' ? (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#183C32]">
                        Top Destinations by Saved Itinerary Volume
                      </h4>
                      <span className="text-[11px] text-[#262824]/60">Hover bar for details</span>
                    </div>

                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={filteredPopularityData}
                          margin={{ top: 20, right: 20, left: 0, bottom: 45 }}
                        >
                          <defs>
                            <linearGradient id="forestGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#183C32" stopOpacity={0.9} />
                              <stop offset="100%" stopColor="#255547" stopOpacity={0.7} />
                            </linearGradient>
                            <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#C4A46A" stopOpacity={0.95} />
                              <stop offset="100%" stopColor="#ad8f55" stopOpacity={0.75} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E8E0D2" vertical={false} />
                          <XAxis
                            dataKey="name"
                            angle={-25}
                            textAnchor="end"
                            interval={0}
                            tick={{ fill: '#262824', fontSize: 10 }}
                            tickLine={false}
                          />
                          <YAxis
                            tick={{ fill: '#262824', fontSize: 10 }}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(v) => `${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`}
                          />
                          <Tooltip
                            content={({ active, payload }: any) => {
                              if (active && payload && payload.length) {
                                const d = payload[0].payload;
                                return (
                                  <div className="bg-white border border-[#E8E0D2] p-3 rounded-xl shadow-xl text-xs space-y-1.5 min-w-[200px] text-[#262824]">
                                    <div className="flex items-center justify-between border-b border-[#E8E0D2] pb-1">
                                      <span className="font-bold text-[#183C32] font-serif text-sm">
                                        {d.name}
                                      </span>
                                      <span className="text-[10px] font-bold text-[#183C32] bg-[#F7F5EF] px-1.5 py-0.5 rounded border border-[#E8E0D2]">
                                        Rank #{d.trendRank}
                                      </span>
                                    </div>
                                    <div className="flex justify-between text-[#262824]/70 text-[11px]">
                                      <span>Nation:</span>
                                      <span className="text-[#183C32] font-semibold">{d.country} ({d.region})</span>
                                    </div>
                                    <div className="flex justify-between text-[#262824]/70 text-[11px]">
                                      <span>Saved Itineraries:</span>
                                      <span className="text-[#183C32] font-bold font-mono">
                                        {d.savedCount.toLocaleString()}
                                      </span>
                                    </div>
                                    <div className="flex justify-between text-[#262824]/70 text-[11px]">
                                      <span>MoM Growth:</span>
                                      <span className="text-emerald-700 font-bold font-mono">
                                        {d.growthRate}
                                      </span>
                                    </div>
                                    <div className="flex justify-between text-[#262824]/70 text-[11px]">
                                      <span>Avg Trip Length:</span>
                                      <span className="text-[#C4A46A] font-semibold">{d.avgDays} Days</span>
                                    </div>
                                    {d.isUserSaved && (
                                      <div className="pt-1.5 border-t border-[#E8E0D2] flex items-center space-x-1.5 text-[10px] font-bold text-[#C4A46A]">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-[#C4A46A]" />
                                        <span>Included in your personal trips!</span>
                                      </div>
                                    )}
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                          <Bar dataKey="savedCount" radius={[6, 6, 0, 0]}>
                            {filteredPopularityData.map((entry) => (
                              <Cell
                                key={entry.id}
                                fill={entry.isUserSaved ? 'url(#goldGrad)' : 'url(#forestGrad)'}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#183C32]">
                        6-Month Itinerary Inclusion Trajectory (Top 3 Destinations)
                      </h4>
                      <span className="text-[11px] text-[#262824]/60">Historical growth pattern</span>
                    </div>

                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={monthlyTrajectory}
                          margin={{ top: 20, right: 20, left: 0, bottom: 20 }}
                        >
                          <defs>
                            <linearGradient id="forestAreaGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#183C32" stopOpacity={0.35} />
                              <stop offset="100%" stopColor="#183C32" stopOpacity={0.0} />
                            </linearGradient>
                            <linearGradient id="goldAreaGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#C4A46A" stopOpacity={0.35} />
                              <stop offset="100%" stopColor="#C4A46A" stopOpacity={0.0} />
                            </linearGradient>
                            <linearGradient id="sandAreaGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#8c7750" stopOpacity={0.3} />
                              <stop offset="100%" stopColor="#8c7750" stopOpacity={0.0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E8E0D2" vertical={false} />
                          <XAxis
                            dataKey="month"
                            tick={{ fill: '#262824', fontSize: 11 }}
                            tickLine={false}
                          />
                          <YAxis
                            tick={{ fill: '#262824', fontSize: 10 }}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(v) => `${(v / 1000).toFixed(1)}k`}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#FFFFFF',
                              borderColor: '#E8E0D2',
                              borderRadius: '0.75rem',
                              fontSize: '11px',
                              color: '#262824',
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="Kyoto & Tokyo"
                            stroke="#183C32"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#forestAreaGrad)"
                          />
                          <Area
                            type="monotone"
                            dataKey="Taj Mahal & Agra"
                            stroke="#C4A46A"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#goldAreaGrad)"
                          />
                          <Area
                            type="monotone"
                            dataKey="Zermatt & Alps"
                            stroke="#8c7750"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#sandAreaGrad)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </div>

              {/* Detailed Breakdown Ranking Table */}
              <div className="bg-[#FFFFFF] rounded-2xl border border-[#E8E0D2] overflow-hidden shadow-sm">
                <div className="p-3.5 bg-[#F7F5EF] border-b border-[#E8E0D2] flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#183C32]">
                    Complete Destination Popularity Leaderboard
                  </h4>
                  <span className="text-[11px] text-[#262824]/60">
                    Updated continuously from user planners
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F7F5EF]/80 text-[#183C32] text-[10px] uppercase font-bold tracking-wider border-b border-[#E8E0D2]">
                      <tr>
                        <th className="py-2.5 px-3">Rank</th>
                        <th className="py-2.5 px-3">Destination</th>
                        <th className="py-2.5 px-3">Country</th>
                        <th className="py-2.5 px-3 text-right">Saved Itineraries</th>
                        <th className="py-2.5 px-3 text-right">30-Day Growth</th>
                        <th className="py-2.5 px-3 text-right">Avg Duration</th>
                        <th className="py-2.5 px-3 text-center">Your Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E0D2]">
                      {filteredPopularityData.map((d) => (
                        <tr
                          key={d.id}
                          className={`hover:bg-[#F7F5EF]/60 transition ${
                            d.isUserSaved ? 'bg-[#C4A46A]/10' : ''
                          }`}
                        >
                          <td className="py-2.5 px-3 font-mono font-bold text-[#183C32]">
                            #{d.trendRank}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="font-bold text-[#183C32] block">{d.name}</span>
                            <span className="text-[10px] text-[#262824]/60">{d.tag}</span>
                          </td>
                          <td className="py-2.5 px-3 text-[#262824]/80">{d.country}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-[#183C32]">
                            {d.savedCount.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-emerald-700 font-semibold">
                            {d.growthRate}
                          </td>
                          <td className="py-2.5 px-3 text-right text-[#262824]/80">
                            ~{d.avgDays} Days
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            {d.isUserSaved ? (
                              <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-[#183C32] bg-[#C4A46A]/20 px-2 py-0.5 rounded-full border border-[#C4A46A]/40">
                                <CheckCircle2 className="w-3 h-3 text-[#C4A46A]" />
                                <span>Saved in Trips</span>
                              </span>
                            ) : (
                              <span className="text-[10px] text-[#262824]/50">Explore</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-[#F7F5EF] p-4 border-t border-[#E8E0D2] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#183C32] hover:bg-[#204e41] text-[#F7F5EF] font-bold text-xs rounded-xl transition cursor-pointer shadow-sm"
          >
            Close Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
