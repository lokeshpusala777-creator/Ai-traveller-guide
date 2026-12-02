import React, { useState } from 'react';
import { Country } from '../types/travel';
import { getVisaRequirement } from '../data/visas';
import {
  X,
  FileCheck2,
  Globe,
  Calendar,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Clock,
} from 'lucide-react';

interface VisaAssistantModalProps {
  countries: Country[];
  onClose: () => void;
}

export const VisaAssistantModal: React.FC<VisaAssistantModalProps> = ({
  countries,
  onClose,
}) => {
  const [nationality, setNationality] = useState('india');
  const [destinationCountry, setDestinationCountry] = useState('japan');

  const visaInfo = getVisaRequirement(nationality, destinationCountry);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Visa Free':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'Visa on Arrival':
        return 'bg-teal-500/20 text-teal-300 border-teal-500/40';
      case 'eVisa Required':
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
      default:
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-750 rounded-3xl shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="bg-slate-950 p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30">
                  Global Travel Compliance
                </span>
                <span className="text-xs text-slate-400">Verified Passport Rules</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white font-serif tracking-tight mt-0.5">
                International Visa & Passport Assistant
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

        {/* Content */}
        <div className="p-6 space-y-6 text-xs sm:text-sm">
          {/* Nationality & Destination Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-950/80 p-4 rounded-2xl border border-slate-800">
            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Your Passport Nationality
              </label>
              <select
                value={nationality}
                onChange={(e) => setNationality(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 text-white rounded-xl border border-slate-700 focus:outline-none focus:border-amber-400 text-xs"
              >
                {countries.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.flag} {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Intended Destination Country
              </label>
              <select
                value={destinationCountry}
                onChange={(e) => setDestinationCountry(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 text-white rounded-xl border border-slate-700 focus:outline-none focus:border-amber-400 text-xs"
              >
                {countries.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.flag} {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Visa Status Result Card */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">
                  Entry Classification
                </span>
                <div className="flex items-center space-x-2 mt-1">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(
                      visaInfo.status
                    )}`}
                  >
                    {visaInfo.status}
                  </span>
                  <span className="text-slate-300 font-semibold text-xs">
                    Up to {visaInfo.maxStayDays} days stay
                  </span>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-[10px] text-slate-500 block uppercase">
                  Passport Minimum Validity
                </span>
                <span className="font-extrabold text-white text-sm">
                  {visaInfo.passportValidityMonths} Months Required
                </span>
              </div>
            </div>

            {/* Checklist of requirements */}
            <div className="pt-3 border-t border-slate-850 space-y-2">
              <strong className="text-white text-xs block">Official Entry Prerequisites:</strong>
              <div className="space-y-1.5">
                {visaInfo.requirements.map((req, idx) => (
                  <div key={idx} className="flex items-start space-x-2 text-slate-300 text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 flex-shrink-0 mt-0.5" />
                    <span>{req}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Government Portal & Verification Date */}
            {visaInfo.officialPortalUrl && (
              <div className="pt-3 border-t border-slate-850 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-[10px] text-slate-500">
                  Last verified with embassy records on: {visaInfo.lastVerifiedDate}
                </span>
                <a
                  href={visaInfo.officialPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg transition"
                >
                  <span>Apply via Official Government Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}
          </div>

          {/* Legal Disclaimer */}
          <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800 text-[11px] text-slate-400 flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <p>
              WanderGuide verifies visa policies through official immigration channels. Immigration border officers hold final entry discretion. Never buy tickets without checking current passport expiration dates.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-950 p-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl"
          >
            Close Assistant
          </button>
        </div>
      </div>
    </div>
  );
};
