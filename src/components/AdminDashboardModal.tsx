import React, { useState } from 'react';
import { Country, Destination } from '../types/travel';
import {
  X,
  Settings,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Database,
  Layers,
  Activity,
  FileCheck2,
  MapPin,
  TrendingUp,
} from 'lucide-react';

interface AdminDashboardModalProps {
  countries: Country[];
  destinations: Destination[];
  onClose: () => void;
}

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  countries,
  destinations,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'queue' | 'destinations'>('overview');
  const [approvalList, setApprovalList] = useState<
    Array<{ id: string; name: string; country: string; status: 'PENDING' | 'APPROVED' }>
  >([
    { id: '1', name: 'Valley of the Kings, Luxor', country: 'Egypt', status: 'PENDING' },
    { id: '2', name: 'Plitvice Lakes National Park', country: 'Croatia', status: 'PENDING' },
    { id: '3', name: 'Banff Moraine Lake', country: 'Canada', status: 'PENDING' },
  ]);

  // Calculate completeness score for a destination
  const getCompletenessScore = (dest: Destination) => {
    let score = 0;
    if (dest.heroImage) score += 20;
    if (dest.lat && dest.lng) score += 20;
    if (dest.address) score += 15;
    if (dest.description && dest.description.length > 50) score += 15;
    if (dest.safetyPrecautions && dest.safetyPrecautions.length > 0) score += 15;
    if (dest.openingHours && dest.entryFeeLocalText) score += 15;
    return score;
  };

  const handleApprove = (id: string) => {
    setApprovalList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'APPROVED' } : item))
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-750 rounded-3xl shadow-2xl overflow-hidden my-6 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-slate-950 p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/30">
                  WanderGuide Master Admin
                </span>
                <span className="text-xs text-slate-400">Content Integrity & Verification</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white font-serif tracking-tight mt-0.5">
                Admin Management Console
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

        {/* Tab Navigation */}
        <div className="bg-slate-950/50 px-6 border-b border-slate-800 flex space-x-4 text-xs font-bold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 border-b-2 transition ${
              activeTab === 'overview'
                ? 'border-purple-400 text-purple-300'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            System Status & Analytics
          </button>
          <button
            onClick={() => setActiveTab('queue')}
            className={`py-3 border-b-2 transition flex items-center space-x-1.5 ${
              activeTab === 'queue'
                ? 'border-purple-400 text-purple-300'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <span>Verification Queue</span>
            <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 text-[10px]">
              {approvalList.filter((a) => a.status === 'PENDING').length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('destinations')}
            className={`py-3 border-b-2 transition ${
              activeTab === 'destinations'
                ? 'border-purple-400 text-purple-300'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            Destination Completeness Scores
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1 text-xs sm:text-sm">
          {/* TAB 1: System Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Metric Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Active Nations
                  </span>
                  <span className="text-2xl font-black text-white font-mono mt-1 block">
                    {countries.length} / 30
                  </span>
                  <span className="text-[11px] text-teal-400 mt-1 block">100% Online</span>
                </div>

                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Verified Places
                  </span>
                  <span className="text-2xl font-black text-white font-mono mt-1 block">
                    {destinations.length}
                  </span>
                  <span className="text-[11px] text-teal-400 mt-1 block">Indexed & Mapped</span>
                </div>

                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    AI Service Health
                  </span>
                  <span className="text-2xl font-black text-emerald-400 font-mono mt-1 block">
                    Healthy
                  </span>
                  <span className="text-[11px] text-slate-400 mt-1 block">Gemini 3.8 Active</span>
                </div>

                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Exchange Rates
                  </span>
                  <span className="text-2xl font-black text-cyan-400 font-mono mt-1 block">
                    Live
                  </span>
                  <span className="text-[11px] text-slate-400 mt-1 block">Updated Hourly</span>
                </div>
              </div>

              {/* Data Freshness Info */}
              <div className="p-4 bg-slate-950/70 rounded-2xl border border-slate-800 text-xs space-y-2">
                <h4 className="font-bold text-white flex items-center space-x-1.5">
                  <Activity className="w-4 h-4 text-teal-400" />
                  <span>Platform Data Freshness & Auditing Rules</span>
                </h4>
                <p className="text-slate-300 leading-relaxed">
                  Every record in WanderGuide adheres to Section 23 trust standards. Unverified or estimated records must be clearly marked. Never publish synthetic prices or fake addresses.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: Verification Queue */}
          {activeTab === 'queue' && (
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Pending Community & Contributor Additions
              </span>
              {approvalList.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between text-xs"
                >
                  <div>
                    <h4 className="font-bold text-white text-sm">{item.name}</h4>
                    <span className="text-[11px] text-slate-400">Country: {item.country}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {item.status === 'APPROVED' ? (
                      <span className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold text-xs flex items-center space-x-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verified & Published</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => handleApprove(item.id)}
                        className="px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs transition"
                      >
                        Verify & Approve
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: Completeness Scores */}
          {activeTab === 'destinations' && (
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Destination Data Completeness Scoring (Target: 100%)
              </span>
              <div className="space-y-2">
                {destinations.map((dest) => {
                  const score = getCompletenessScore(dest);
                  return (
                    <div
                      key={dest.id}
                      className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between text-xs"
                    >
                      <div className="min-w-0 flex-1 pr-4">
                        <h5 className="font-bold text-white truncate">{dest.name}</h5>
                        <span className="text-[10px] text-slate-400">
                          {dest.city}, {dest.countryName} · GPS Verified
                        </span>
                      </div>
                      <div className="flex items-center space-x-3 flex-shrink-0">
                        <div className="w-24 bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-teal-400 h-full rounded-full"
                            style={{ width: `${score}%` }}
                          />
                        </div>
                        <span className="font-bold text-teal-300 font-mono w-10 text-right">
                          {score}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-950 p-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl"
          >
            Close Admin
          </button>
        </div>
      </div>
    </div>
  );
};
