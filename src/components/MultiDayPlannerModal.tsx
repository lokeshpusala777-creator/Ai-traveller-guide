import React, { useState } from 'react';
import { Destination, ItineraryDay } from '../types/travel';
import { generateAIPlan } from '../services/api';
import {
  X,
  Calendar,
  Sparkles,
  Clock,
  MapPin,
  Utensils,
  Bed,
  Plus,
  Trash2,
  Printer,
  Save,
  CheckCircle2,
  DollarSign,
  ArrowRight,
  Sun,
  Sunset,
  Moon,
  Compass,
} from 'lucide-react';

interface MultiDayPlannerModalProps {
  destinations: Destination[];
  onClose: () => void;
  onSaveItinerary: (itinerary: any) => void;
  selectedCurrency: string;
}

export const MultiDayPlannerModal: React.FC<MultiDayPlannerModalProps> = ({
  destinations,
  onClose,
  onSaveItinerary,
  selectedCurrency,
}) => {
  const [destinationInput, setDestinationInput] = useState('Kyoto & Tokyo, Japan');
  const [numDays, setNumDays] = useState(3);
  const [budgetTier, setBudgetTier] = useState('standard');
  const [travellers, setTravellers] = useState(2);
  const [interests, setInterests] = useState<string[]>(['Culture', 'Food', 'Temples']);
  const [isGenerating, setIsGenerating] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Initial Sample Day-by-Day Itinerary
  const [days, setDays] = useState<ItineraryDay[]>([
    {
      day: 1,
      title: 'Arrival, Ancient Shrines & Bamboo Groves',
      morning: {
        title: 'Fushimi Inari Taisha 10,000 Torii Gates',
        notes: 'Arrive early at 7:00 AM to beat the mid-morning tour buses.',
        estimatedCostUSD: 0,
        time: '07:30 AM – 10:30 AM',
      },
      lunch: {
        restaurant: 'Nishiki Market Street Food Alleys',
        dish: 'Fresh Grilled Yakitori, Tamagoyaki & Dango',
        estimatedCostUSD: 18,
      },
      afternoon: {
        title: 'Arashiyama Bamboo Grove & Tenryu-ji Zen Temple',
        notes: 'Walk through the towering green bamboo canopy and stroll Togetsukyo Bridge.',
        estimatedCostUSD: 12,
        time: '01:30 PM – 04:30 PM',
      },
      evening: {
        viewpointOrActivity: 'Gion Historic Geisha District Walking Tour',
        notes: 'Spot traditional wooden machiya townhouses and lanterns at dusk.',
        estimatedCostUSD: 25,
        time: '06:00 PM – 08:30 PM',
      },
      nightStay: {
        hotel: 'Traditional Machiya Ryokan with Onsen',
        location: 'Higashiyama, Kyoto',
      },
    },
    {
      day: 2,
      title: 'Golden Pavilions & Philosopher’s Path',
      morning: {
        title: 'Kinkaku-ji (The Golden Pavilion)',
        notes: 'Mirrored gold leaf reflection across Kyoko-chi mirror pond.',
        estimatedCostUSD: 6,
        time: '09:00 AM – 11:30 AM',
      },
      lunch: {
        restaurant: 'Omen Udon Traditional Noodle House',
        dish: 'Handmade Wheat Udon with Mountain Vegetables & Sesame Broth',
        estimatedCostUSD: 16,
      },
      afternoon: {
        title: 'Philosopher’s Path (Tetsugaku-no-Michi) & Silver Pavilion',
        notes: 'Peaceful stone path alongside canal flanked by weeping cherry trees.',
        estimatedCostUSD: 8,
        time: '01:30 PM – 04:00 PM',
      },
      evening: {
        viewpointOrActivity: 'Kiyomizu-dera Temple Wooden Terrace Sunset',
        notes: 'Watch the sun sink over Kyoto city from the 13-meter cantilevered wooden deck.',
        estimatedCostUSD: 15,
        time: '05:30 PM – 08:00 PM',
      },
      nightStay: {
        hotel: 'Boutique Hotel Kyoto Station',
        location: 'Shimogyo Ward',
      },
    },
    {
      day: 3,
      title: 'Tea Ceremonies & High-Speed Shinkansen',
      morning: {
        title: 'Traditional Uji Matcha Tea Ceremony Workshop',
        notes: 'Learn whisking chasen techniques and enjoy seasonal wagashi sweets.',
        estimatedCostUSD: 25,
        time: '09:30 AM – 11:30 AM',
      },
      lunch: {
        restaurant: 'Gion Karyo Kaiseki Lunch',
        dish: 'Seasonal 7-Course Kyoto Multi-Course Kaiseki Menu',
        estimatedCostUSD: 45,
      },
      afternoon: {
        title: 'Nijo Castle Nightingale Floors & Royal Gardens',
        notes: 'Floors intentionally chirp like nightingales when walked on to warn of ninjas.',
        estimatedCostUSD: 10,
        time: '01:30 PM – 04:00 PM',
      },
      evening: {
        viewpointOrActivity: 'Bullet Train Shinkansen to Tokyo & Skyline Dinner',
        notes: 'Scenic 285 km/h transit with sunset view of Mount Fuji.',
        estimatedCostUSD: 95,
        time: '05:00 PM – 08:30 PM',
      },
      nightStay: {
        hotel: 'Shinjuku Skyline View Hotel',
        location: 'Tokyo',
      },
    },
  ]);

  const handleGenerateAI = async () => {
    setIsGenerating(true);
    setSavedSuccess(false);
    const result = await generateAIPlan({
      destination: destinationInput,
      numDays,
      budgetTier,
      travellers,
      interests,
    });
    if (result && result.days && result.days.length > 0) {
      setDays(result.days);
    }
    setIsGenerating(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSave = () => {
    onSaveItinerary({
      title: `${numDays}-Day Curated Journey in ${destinationInput}`,
      days,
      travellers,
      budgetTier,
      createdAt: new Date().toISOString(),
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const totalTripCostUSD = days.reduce(
    (acc, d) =>
      acc +
      d.morning.estimatedCostUSD +
      d.lunch.estimatedCostUSD +
      d.afternoon.estimatedCostUSD +
      d.evening.estimatedCostUSD,
    0
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in print:p-0 print:bg-white print:text-black">
      <div className="relative w-full max-w-5xl bg-slate-900 border border-slate-750 rounded-3xl shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col print:border-none print:shadow-none print:max-h-none">
        {/* Modal Header */}
        <div className="bg-slate-950 p-6 border-b border-slate-800 flex items-center justify-between print:hidden">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                  Smart Route Sequencing
                </span>
                <span className="text-xs text-slate-400">Day-by-Day Journey Builder</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white font-serif tracking-tight mt-0.5">
                Multi-Day Itinerary Planner
              </h2>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition"
              title="Print or Export PDF"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={handleSave}
              className="px-3.5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center space-x-1.5 transition"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savedSuccess ? 'Saved!' : 'Save Trip'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1 text-xs sm:text-sm">
          {/* AI Generator Panel */}
          <div className="bg-gradient-to-r from-cyan-950/40 via-slate-900 to-teal-950/40 p-4 rounded-2xl border border-cyan-500/30 print:hidden space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-cyan-300 font-bold text-xs">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>AI-POWERED ITINERARY ENGINE (GEMINI 3.8 FLASH)</span>
              </div>
              <span className="text-[11px] text-slate-400">
                Arranges attractions by proximity & realistic opening times
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  value={destinationInput}
                  onChange={(e) => setDestinationInput(e.target.value)}
                  placeholder="Destination (e.g. Switzerland, Rome, Bali)"
                  className="w-full px-3 py-2 bg-slate-950/80 text-white rounded-xl border border-slate-700 text-xs focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <select
                  value={numDays}
                  onChange={(e) => setNumDays(parseInt(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-950/80 text-white rounded-xl border border-slate-700 text-xs focus:outline-none focus:border-cyan-400"
                >
                  <option value={1}>1 Day</option>
                  <option value={2}>2 Days (Weekend)</option>
                  <option value={3}>3 Days</option>
                  <option value={5}>5 Days</option>
                  <option value={7}>7 Days (1 Week)</option>
                </select>
              </div>

              <div>
                <button
                  onClick={handleGenerateAI}
                  disabled={isGenerating}
                  className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-slate-950 font-bold text-xs flex items-center justify-center space-x-1.5 transition disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isGenerating ? 'Building Route...' : 'Generate Plan'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Printable Document Title */}
          <div className="pb-4 border-b border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-teal-400 text-xs uppercase font-bold tracking-wider">
                WanderGuide Itinerary Route
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-white font-serif mt-0.5">
                {numDays}-Day Curated Journey: {destinationInput}
              </h3>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 uppercase block">Total Activities Est.</span>
              <span className="text-base font-extrabold text-teal-300 font-mono">
                ${totalTripCostUSD} USD / person
              </span>
            </div>
          </div>

          {/* Day by Day Plan */}
          <div className="space-y-6">
            {days.map((dayItem) => (
              <div
                key={dayItem.day}
                className="bg-slate-950/80 rounded-2xl border border-slate-800 p-5 space-y-4 shadow-sm"
              >
                {/* Day Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center space-x-2">
                    <span className="w-7 h-7 rounded-lg bg-teal-500/20 text-teal-300 font-bold flex items-center justify-center text-xs">
                      {dayItem.day}
                    </span>
                    <h4 className="font-bold text-white text-sm sm:text-base">
                      {dayItem.title}
                    </h4>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">
                    Day Budget: ${dayItem.morning.estimatedCostUSD + dayItem.lunch.estimatedCostUSD + dayItem.afternoon.estimatedCostUSD + dayItem.evening.estimatedCostUSD}
                  </span>
                </div>

                {/* Slots: Morning, Lunch, Afternoon, Evening, Stay */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  {/* Morning */}
                  <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                    <div className="flex items-center space-x-1.5 text-amber-400 font-bold text-[11px] mb-1">
                      <Sun className="w-3.5 h-3.5" />
                      <span>Morning: {dayItem.morning.time}</span>
                    </div>
                    <h5 className="font-bold text-white text-xs mb-1">{dayItem.morning.title}</h5>
                    <p className="text-slate-400 text-[11px] leading-relaxed">{dayItem.morning.notes}</p>
                    <span className="text-[10px] font-semibold text-teal-300 mt-2 block">
                      Fee: {dayItem.morning.estimatedCostUSD === 0 ? 'Free' : `$${dayItem.morning.estimatedCostUSD}`}
                    </span>
                  </div>

                  {/* Lunch */}
                  <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                    <div className="flex items-center space-x-1.5 text-emerald-400 font-bold text-[11px] mb-1">
                      <Utensils className="w-3.5 h-3.5" />
                      <span>Lunch Dining</span>
                    </div>
                    <h5 className="font-bold text-white text-xs mb-1">{dayItem.lunch.restaurant}</h5>
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      Recommended: {dayItem.lunch.dish}
                    </p>
                    <span className="text-[10px] font-semibold text-teal-300 mt-2 block">
                      Est. ~${dayItem.lunch.estimatedCostUSD}
                    </span>
                  </div>

                  {/* Afternoon */}
                  <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                    <div className="flex items-center space-x-1.5 text-cyan-400 font-bold text-[11px] mb-1">
                      <Compass className="w-3.5 h-3.5" />
                      <span>Afternoon: {dayItem.afternoon.time}</span>
                    </div>
                    <h5 className="font-bold text-white text-xs mb-1">{dayItem.afternoon.title}</h5>
                    <p className="text-slate-400 text-[11px] leading-relaxed">{dayItem.afternoon.notes}</p>
                    <span className="text-[10px] font-semibold text-teal-300 mt-2 block">
                      Fee: ${dayItem.afternoon.estimatedCostUSD}
                    </span>
                  </div>

                  {/* Evening */}
                  <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                    <div className="flex items-center space-x-1.5 text-purple-400 font-bold text-[11px] mb-1">
                      <Sunset className="w-3.5 h-3.5" />
                      <span>Evening: {dayItem.evening.time}</span>
                    </div>
                    <h5 className="font-bold text-white text-xs mb-1">
                      {dayItem.evening.viewpointOrActivity}
                    </h5>
                    <p className="text-slate-400 text-[11px] leading-relaxed">{dayItem.evening.notes}</p>
                    <span className="text-[10px] font-semibold text-teal-300 mt-2 block">
                      Est. ~${dayItem.evening.estimatedCostUSD}
                    </span>
                  </div>
                </div>

                {/* Night Stay Recommendation */}
                <div className="p-2.5 rounded-xl bg-slate-900/50 border border-slate-800/80 flex items-center justify-between text-xs text-slate-300">
                  <div className="flex items-center space-x-2">
                    <Bed className="w-4 h-4 text-cyan-400" />
                    <span>
                      Overnight Stay: <strong>{dayItem.nightStay.hotel}</strong> ({dayItem.nightStay.location})
                    </span>
                  </div>
                  <span className="text-[10px] text-teal-400 font-medium">Near Attraction Hub</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-950 p-4 border-t border-slate-800 flex justify-between items-center print:hidden">
          <div className="text-xs text-slate-400">
            {days.length} Days Planned · Real-time proximity optimized
          </div>
          <div className="flex space-x-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
            <button
              onClick={onClose}
              className="px-5 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-xl text-xs font-bold transition"
            >
              Done Planning
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
