import React, { useState } from 'react';
import { CrowdMonthlyData } from '../types/travel';
import { Users, Sun, CloudRain, Clock, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';

interface CrowdPopularityChartProps {
  monthlyData: CrowdMonthlyData[];
  leastCrowdedPeriod: string;
  bestTimesOfDay: string[];
}

export const CrowdPopularityChart: React.FC<CrowdPopularityChartProps> = ({
  monthlyData,
  leastCrowdedPeriod,
  bestTimesOfDay,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string>(
    monthlyData[new Date().getMonth()]?.month || monthlyData[0]?.month || 'Jan'
  );

  const activeData = monthlyData.find((m) => m.month === selectedMonth) || monthlyData[0];

  const getCrowdColor = (level: string) => {
    switch (level) {
      case 'Low':
        return 'bg-emerald-600 text-white';
      case 'Moderate':
        return 'bg-[#C4A46A] text-[#183C32]';
      case 'High':
        return 'bg-amber-600 text-white';
      case 'Peak':
        return 'bg-rose-700 text-white';
      default:
        return 'bg-[#E8E0D2] text-[#262824]';
    }
  };

  const getBarHeightPercent = (score: number) => {
    // Score 1 to 10
    return `${Math.max(15, Math.min(100, score * 10))}%`;
  };

  return (
    <div className="bg-[#FFFFFF] rounded-2xl border border-[#E8E0D2] p-6 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-[#E8E0D2] gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold tracking-wider uppercase text-[#C4A46A] mb-1">
            <Users className="w-3.5 h-3.5" />
            <span>Visitor Intelligence & Crowd Analytics</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#183C32]">
            Visitor Popularity & Least-Crowded Periods
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center space-x-1.5 px-3 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
            <span>Low (Serene)</span>
          </div>
          <div className="flex items-center space-x-1.5 px-3 py-1 rounded bg-amber-50 text-amber-800 border border-amber-200">
            <span className="w-2 h-2 rounded-full bg-[#C4A46A]"></span>
            <span>Moderate</span>
          </div>
          <div className="flex items-center space-x-1.5 px-3 py-1 rounded bg-rose-50 text-rose-800 border border-rose-200">
            <span className="w-2 h-2 rounded-full bg-rose-600"></span>
            <span>Peak Crowds</span>
          </div>
        </div>
      </div>

      {/* 12-Month Bar Visualization */}
      <div className="pt-6">
        <div className="grid grid-cols-12 gap-1 sm:gap-2 h-44 items-end pt-4 pb-2">
          {monthlyData.map((item) => {
            const isSelected = item.month === selectedMonth;
            return (
              <button
                key={item.month}
                onClick={() => setSelectedMonth(item.month)}
                className="flex flex-col items-center h-full justify-end group focus:outline-none"
              >
                {/* Bar */}
                <div
                  style={{ height: getBarHeightPercent(item.score) }}
                  className={`w-full rounded-t transition-all duration-300 relative ${
                    item.crowdLevel === 'Low'
                      ? 'bg-emerald-500 hover:bg-emerald-600'
                      : item.crowdLevel === 'Moderate'
                      ? 'bg-[#C4A46A] hover:bg-[#b09057]'
                      : item.crowdLevel === 'High'
                      ? 'bg-amber-600 hover:bg-amber-700'
                      : 'bg-rose-600 hover:bg-rose-700'
                  } ${isSelected ? 'ring-2 ring-[#183C32] ring-offset-2' : 'opacity-85 group-hover:opacity-100'}`}
                >
                  <span className="sr-only">
                    {item.month}: {item.crowdLevel}
                  </span>
                </div>

                {/* Month Label */}
                <span
                  className={`mt-2 text-xs font-medium font-sans ${
                    isSelected ? 'text-[#183C32] font-bold underline' : 'text-[#262824]/70'
                  }`}
                >
                  {item.month}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Month Detail Card */}
      {activeData && (
        <div className="mt-4 p-4 rounded-xl bg-[#F7F5EF] border border-[#E8E0D2] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="p-3 rounded-lg bg-white border border-[#E8E0D2] text-center min-w-[70px]">
              <span className="text-xs uppercase font-mono text-[#262824]/60 block">Month</span>
              <span className="text-lg font-serif font-bold text-[#183C32]">{activeData.month}</span>
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getCrowdColor(activeData.crowdLevel)}`}>
                  {activeData.crowdLevel} Density ({activeData.score}/10)
                </span>
                <span className="text-xs font-medium text-[#262824]">
                  · {activeData.seasonTag}
                </span>
              </div>
              <p className="text-xs text-[#262824]/80 mt-1">
                {activeData.crowdLevel === 'Low'
                  ? 'Recommended for peaceful exploration, minimal queueing, and authentic atmosphere.'
                  : activeData.crowdLevel === 'Moderate'
                  ? 'Balanced conditions with pleasant seasonal weather and manageable visitor volumes.'
                  : 'High demand period. Expect queues at entry gates and book advance tickets.'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-6 text-xs text-[#262824] shrink-0 border-t sm:border-t-0 sm:border-l border-[#E8E0D2] pt-2 sm:pt-0 sm:pl-6">
            <div className="flex items-center space-x-2">
              <Sun className="w-4 h-4 text-amber-600" />
              <div>
                <span className="text-[10px] text-[#262824]/60 block uppercase">Avg Temp</span>
                <span className="font-semibold">{activeData.tempC}°C</span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <CloudRain className="w-4 h-4 text-teal-600" />
              <div>
                <span className="text-[10px] text-[#262824]/60 block uppercase">Rainfall</span>
                <span className="font-semibold">{activeData.rainfallMm} mm</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recommended Windows Highlight Grid */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Least Crowded Period Box */}
        <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50">
          <div className="flex items-center space-x-2 text-emerald-800 font-serif font-semibold text-sm mb-1.5">
            <Calendar className="w-4 h-4 text-emerald-700" />
            <span>Optimal Least-Crowded Season</span>
          </div>
          <p className="text-sm font-medium text-emerald-950">
            {leastCrowdedPeriod}
          </p>
          <p className="text-xs text-emerald-800/80 mt-1">
            Significantly shorter lines, discounted boutique accommodation rates, and tranquil photography opportunities.
          </p>
        </div>

        {/* Best Times of Day Box */}
        <div className="p-4 rounded-xl border border-[#C4A46A]/40 bg-[#F7F5EF]">
          <div className="flex items-center space-x-2 text-[#183C32] font-serif font-semibold text-sm mb-1.5">
            <Clock className="w-4 h-4 text-[#C4A46A]" />
            <span>Best Hours of the Day</span>
          </div>
          <ul className="space-y-1">
            {bestTimesOfDay.map((time, idx) => (
              <li key={idx} className="text-xs text-[#262824] flex items-start space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#C4A46A] shrink-0 mt-0.5" />
                <span>{time}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
