import React, { useState } from 'react';
import { Destination } from '../types/travel';
import {
  calculateTripBudget,
  canAffordTrip,
  TransportOption,
} from '../utils/travelCalculator';
import {
  X,
  DollarSign,
  Calculator,
  Calendar,
  Users,
  Compass,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sparkles,
  PieChart,
  Bed,
  Utensils,
  Shield,
  Ticket,
} from 'lucide-react';

interface TripCostCalculatorModalProps {
  destination: Destination | null;
  initialTransport?: TransportOption;
  onClose: () => void;
  selectedCurrency: string;
  currencyRate: number;
}

export const TripCostCalculatorModal: React.FC<TripCostCalculatorModalProps> = ({
  destination,
  initialTransport,
  onClose,
  selectedCurrency,
  currencyRate,
}) => {
  if (!destination) return null;

  const [numTravellers, setNumTravellers] = useState(2);
  const [numDays, setNumDays] = useState(5);
  const [tier, setTier] = useState<'budget' | 'standard' | 'luxury'>('standard');
  const [transportType, setTransportType] = useState<'flight' | 'train' | 'bus' | 'car' | 'bike'>(
    (initialTransport?.type as any) || 'flight'
  );
  const [accommodationType, setAccommodationType] = useState<
    'hostel_budget' | 'standard_hotel' | 'luxury_resort'
  >('standard_hotel');
  const [foodPreference, setFoodPreference] = useState<'street_local' | 'mix' | 'fine_dining'>('mix');
  const [includeInsurance, setIncludeInsurance] = useState(true);
  const [includeActivities, setIncludeActivities] = useState(true);

  // "Can I Afford This Trip?" User Input
  const [userBudgetInput, setUserBudgetInput] = useState<string>('2000');

  const budgetBreakdown = calculateTripBudget(
    {
      distanceKm: 1200,
      numTravellers,
      numDays,
      tier,
      transportType,
      foodPreference,
      accommodationType,
      includeInsurance,
      includeActivities,
      currencyRateToUSD: currencyRate,
    },
    selectedCurrency
  );

  const numericUserBudget = parseFloat(userBudgetInput) || 0;
  const affordability = canAffordTrip(
    numericUserBudget,
    budgetBreakdown.totalEstimatedCost,
    selectedCurrency
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-750 rounded-3xl shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="bg-slate-950 p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                  Cost Intelligence
                </span>
                <span className="text-xs text-slate-400">Accurate Trip Estimation</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white font-serif tracking-tight mt-0.5">
                Complete Trip Cost Calculator — {destination.name}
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
          {/* Controls Bar: Travellers, Days, Budget Tier */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950/80 p-4 rounded-2xl border border-slate-800">
            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1 flex items-center space-x-1">
                <Users className="w-3.5 h-3.5 text-cyan-400" />
                <span>Number of Travellers</span>
              </label>
              <select
                value={numTravellers}
                onChange={(e) => setNumTravellers(parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-slate-900 text-white rounded-xl border border-slate-700 focus:outline-none focus:border-teal-400"
              >
                {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'Solo Traveller' : 'Travellers'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1 flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                <span>Trip Duration (Days)</span>
              </label>
              <select
                value={numDays}
                onChange={(e) => setNumDays(parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-slate-900 text-white rounded-xl border border-slate-700 focus:outline-none focus:border-teal-400"
              >
                {[1, 2, 3, 4, 5, 7, 10, 14, 21, 30].map((d) => (
                  <option key={d} value={d}>
                    {d} Days {d === 1 ? '(Day trip)' : d === 7 ? '(1 Week)' : d === 14 ? '(2 Weeks)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1 flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                <span>Overall Budget Tier</span>
              </label>
              <div className="grid grid-cols-3 gap-1 bg-slate-900 p-1 rounded-xl border border-slate-700">
                {(['budget', 'standard', 'luxury'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setTier(t);
                      if (t === 'budget') {
                        setAccommodationType('hostel_budget');
                        setFoodPreference('street_local');
                      } else if (t === 'luxury') {
                        setAccommodationType('luxury_resort');
                        setFoodPreference('fine_dining');
                      } else {
                        setAccommodationType('standard_hotel');
                        setFoodPreference('mix');
                      }
                    }}
                    className={`py-1 rounded-lg text-xs font-bold capitalize transition ${
                      tier === t
                        ? 'bg-teal-400 text-slate-950 shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Preferences Grid (Lodging, Food, Transport, Insurance) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Accommodation Selection */}
            <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
              <span className="font-bold text-white text-xs block mb-1 flex items-center space-x-1.5">
                <Bed className="w-3.5 h-3.5 text-cyan-400" />
                <span>Accommodation</span>
              </span>
              <select
                value={accommodationType}
                onChange={(e) => setAccommodationType(e.target.value as any)}
                className="w-full mt-1 px-2.5 py-1.5 bg-slate-900 text-xs text-white rounded-lg border border-slate-700"
              >
                <option value="hostel_budget">Hostel / Guesthouse ($35/nt)</option>
                <option value="standard_hotel">3-4 Star Hotel ($90/nt)</option>
                <option value="luxury_resort">5-Star Luxury Resort ($280/nt)</option>
              </select>
            </div>

            {/* Dining Style */}
            <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
              <span className="font-bold text-white text-xs block mb-1 flex items-center space-x-1.5">
                <Utensils className="w-3.5 h-3.5 text-amber-400" />
                <span>Dining Style</span>
              </span>
              <select
                value={foodPreference}
                onChange={(e) => setFoodPreference(e.target.value as any)}
                className="w-full mt-1 px-2.5 py-1.5 bg-slate-900 text-xs text-white rounded-lg border border-slate-700"
              >
                <option value="street_local">Authentic Street & Local ($20/day)</option>
                <option value="mix">Boutique Bistros & Cafes ($45/day)</option>
                <option value="fine_dining">Gourmet & Fine Dining ($110/day)</option>
              </select>
            </div>

            {/* Transport Mode */}
            <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
              <span className="font-bold text-white text-xs block mb-1 flex items-center space-x-1.5">
                <Compass className="w-3.5 h-3.5 text-teal-400" />
                <span>Transit Mode</span>
              </span>
              <select
                value={transportType}
                onChange={(e) => setTransportType(e.target.value as any)}
                className="w-full mt-1 px-2.5 py-1.5 bg-slate-900 text-xs text-white rounded-lg border border-slate-700"
              >
                <option value="flight">Flight (Fastest)</option>
                <option value="train">Train / Rail (Scenic)</option>
                <option value="bus">AC Bus (Budget)</option>
                <option value="car">Road Trip Car</option>
                <option value="bike">Motorcycle Tour</option>
              </select>
            </div>

            {/* Inclusions Toggles */}
            <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800 flex flex-col justify-center space-y-2 text-xs">
              <label className="flex items-center space-x-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={includeInsurance}
                  onChange={(e) => setIncludeInsurance(e.target.checked)}
                  className="rounded text-teal-400 focus:ring-0"
                />
                <span>Travel Insurance & Visa</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={includeActivities}
                  onChange={(e) => setIncludeActivities(e.target.checked)}
                  className="rounded text-teal-400 focus:ring-0"
                />
                <span>Tours & Entry Tickets</span>
              </label>
            </div>
          </div>

          {/* Grand Total Highlights Box */}
          <div className="bg-gradient-to-r from-teal-950/60 via-slate-900 to-cyan-950/50 p-6 rounded-3xl border border-teal-500/40 text-center">
            <span className="text-xs uppercase font-bold tracking-wider text-teal-300 block mb-1">
              Estimated Comprehensive Journey Budget ({numTravellers} Travellers · {numDays} Days)
            </span>
            <div className="text-3xl sm:text-5xl font-black text-white font-serif tracking-tight">
              {budgetBreakdown.currency} {budgetBreakdown.totalEstimatedCost.toLocaleString()}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-300">
              <div className="bg-slate-950/60 px-3 py-1.5 rounded-lg border border-slate-800">
                Per Person: <strong className="text-teal-300">{budgetBreakdown.currency} {budgetBreakdown.perPersonCost.toLocaleString()}</strong>
              </div>
              <div className="bg-slate-950/60 px-3 py-1.5 rounded-lg border border-slate-800">
                Daily Average / Person: <strong className="text-cyan-300">{budgetBreakdown.currency} {budgetBreakdown.dailyAveragePerPerson.toLocaleString()}</strong>
              </div>
              <div className="bg-slate-950/60 px-3 py-1.5 rounded-lg border border-slate-800">
                Emergency Buffer (10%): <strong className="text-amber-300">{budgetBreakdown.currency} {budgetBreakdown.emergencyBuffer.toLocaleString()}</strong>
              </div>
            </div>
          </div>

          {/* Itemized Cost Breakdown Table */}
          <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3 flex items-center space-x-1.5">
              <PieChart className="w-4 h-4 text-teal-400" />
              <span>Itemized Expense Breakdown</span>
            </h4>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-850">
                <span className="text-slate-300">1. Transport from Home (One-way)</span>
                <span className="font-bold text-white">{budgetBreakdown.currency} {budgetBreakdown.transportCost.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-850">
                <span className="text-slate-300">2. Return Transportation</span>
                <span className="font-bold text-white">{budgetBreakdown.currency} {budgetBreakdown.returnTransportCost.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-850">
                <span className="text-slate-300">3. Accommodation ({numDays} Nights, {Math.ceil(numTravellers / 2)} Room(s))</span>
                <span className="font-bold text-white">{budgetBreakdown.currency} {budgetBreakdown.accommodationCost.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-850">
                <span className="text-slate-300">4. Food & Dining ({numTravellers} pax × {numDays} days)</span>
                <span className="font-bold text-white">{budgetBreakdown.currency} {budgetBreakdown.foodCost.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-850">
                <span className="text-slate-300">5. Local Transport (Metro / Taxis / Bike Rental)</span>
                <span className="font-bold text-white">{budgetBreakdown.currency} {budgetBreakdown.localTransportCost.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-850">
                <span className="text-slate-300">6. Attraction Tickets & Adventure Experiences</span>
                <span className="font-bold text-white">{budgetBreakdown.currency} {budgetBreakdown.activitiesCost.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-850">
                <span className="text-slate-300">7. Travel Insurance & Entry Fees</span>
                <span className="font-bold text-white">{budgetBreakdown.currency} {budgetBreakdown.insuranceAndVisaCost.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-850 text-amber-300">
                <span>8. Safety & Emergency Contingency Reserve (10%)</span>
                <span className="font-bold">{budgetBreakdown.currency} {budgetBreakdown.emergencyBuffer.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* SIGNATURE FEATURE: CAN I AFFORD THIS TRIP? */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-400 flex items-center justify-center font-bold">
                ?
              </div>
              <div>
                <h4 className="font-bold text-white text-sm">
                  Feature: "CAN I AFFORD THIS TRIP?"
                </h4>
                <p className="text-xs text-slate-400">
                  Enter your total available spending budget. WanderGuide will analyze if this trip is feasible and suggest optimizations.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-teal-400 text-sm">
                  {selectedCurrency}
                </span>
                <input
                  type="number"
                  value={userBudgetInput}
                  onChange={(e) => setUserBudgetInput(e.target.value)}
                  placeholder="Enter your available budget"
                  className="w-full pl-12 pr-4 py-2.5 bg-slate-900 text-sm font-bold text-white rounded-xl border border-slate-700 focus:outline-none focus:border-teal-400"
                />
              </div>

              {/* Status pill */}
              <div
                className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 w-full sm:w-auto justify-center ${
                  affordability.isAffordable
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}
              >
                {affordability.isAffordable ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Trip Fits Your Budget ({affordability.percentCovered}%)</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4 text-amber-400" />
                    <span>Exceeds Budget ({affordability.percentCovered}%)</span>
                  </>
                )}
              </div>
            </div>

            {/* Recommendations */}
            <div className="p-3.5 bg-slate-900/80 rounded-xl border border-slate-800 text-xs space-y-1.5">
              <span className="font-bold text-slate-300 block mb-1">
                WanderGuide Smart Recommendations:
              </span>
              {affordability.recommendations.map((rec, idx) => (
                <div key={idx} className="flex items-start space-x-2 text-slate-300">
                  <span className="text-teal-400 font-bold">•</span>
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-950 p-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition"
          >
            Close Calculator
          </button>
        </div>
      </div>
    </div>
  );
};
