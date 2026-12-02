import React, { useState } from 'react';
import { Country } from '../types/travel';
import {
  X,
  ShieldAlert,
  PhoneCall,
  Flame,
  HeartPulse,
  Compass,
  AlertTriangle,
  Info,
  MapPin,
} from 'lucide-react';

interface EmergencySOSModalProps {
  countries: Country[];
  onClose: () => void;
}

export const EmergencySOSModal: React.FC<EmergencySOSModalProps> = ({
  countries,
  onClose,
}) => {
  const [selectedCountryId, setSelectedCountryId] = useState('india');

  const selectedCountry =
    countries.find((c) => c.id === selectedCountryId) || countries[0];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-red-900/50 rounded-3xl shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-950 via-slate-950 to-slate-950 p-6 border-b border-red-900/40 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400">
              <ShieldAlert className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/30">
                  Global Emergency Hub
                </span>
                <span className="text-xs text-slate-400">Verified Rescue Numbers</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white font-serif tracking-tight mt-0.5">
                SOS & Emergency Quick-Dial Directory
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
          {/* Country Selector */}
          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Select Your Current Location
            </label>
            <select
              value={selectedCountryId}
              onChange={(e) => setSelectedCountryId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-950 text-white font-bold rounded-xl border border-slate-700 focus:outline-none focus:border-red-500 text-xs sm:text-sm cursor-pointer"
            >
              {countries.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.flag} {c.name} (Calling code: {c.callingCode})
                </option>
              ))}
            </select>
          </div>

          {/* Quick-Dial Hotlines Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Police */}
            <div className="p-4 bg-slate-950 rounded-2xl border border-red-900/40 text-center flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 mx-auto rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center mb-2">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold uppercase text-slate-400 block">
                  Police Emergency
                </span>
                <span className="text-2xl font-black text-white font-mono block my-1">
                  {selectedCountry.emergencyNumbers.police}
                </span>
              </div>
              <a
                href={`tel:${selectedCountry.emergencyNumbers.police}`}
                className="mt-2 py-2 px-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center justify-center space-x-1.5 transition"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Call Police</span>
              </a>
            </div>

            {/* Medical Ambulance */}
            <div className="p-4 bg-slate-950 rounded-2xl border border-red-900/40 text-center flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 mx-auto rounded-full bg-red-500/20 text-red-400 flex items-center justify-center mb-2">
                  <HeartPulse className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold uppercase text-slate-400 block">
                  Ambulance / Medical
                </span>
                <span className="text-2xl font-black text-white font-mono block my-1">
                  {selectedCountry.emergencyNumbers.ambulance}
                </span>
              </div>
              <a
                href={`tel:${selectedCountry.emergencyNumbers.ambulance}`}
                className="mt-2 py-2 px-3 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl flex items-center justify-center space-x-1.5 transition"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Call Ambulance</span>
              </a>
            </div>

            {/* Fire Brigade */}
            <div className="p-4 bg-slate-950 rounded-2xl border border-red-900/40 text-center flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 mx-auto rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mb-2">
                  <Flame className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold uppercase text-slate-400 block">
                  Fire Service
                </span>
                <span className="text-2xl font-black text-white font-mono block my-1">
                  {selectedCountry.emergencyNumbers.fire}
                </span>
              </div>
              <a
                href={`tel:${selectedCountry.emergencyNumbers.fire}`}
                className="mt-2 py-2 px-3 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center space-x-1.5 transition"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Call Fire</span>
              </a>
            </div>
          </div>

          {/* Tourist Helpline if available */}
          {selectedCountry.emergencyNumbers.touristHelp && (
            <div className="p-4 bg-teal-950/20 rounded-2xl border border-teal-500/30 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-teal-400 block">
                  Specialized Tourist Assistance
                </span>
                <h4 className="font-bold text-white text-sm">Official Tourist Police / Helpline</h4>
                <p className="text-slate-300 text-xs">
                  English-speaking operators assisting with disputes, lost passports, or local medical triage.
                </p>
              </div>
              <a
                href={`tel:${selectedCountry.emergencyNumbers.touristHelp}`}
                className="py-2 px-4 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-xl flex items-center space-x-1.5 whitespace-nowrap"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Dial {selectedCountry.emergencyNumbers.touristHelp}</span>
              </a>
            </div>
          )}

          {/* Critical Travel Emergency Checklist */}
          <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-2 text-xs">
            <h4 className="font-bold text-white flex items-center space-x-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>In Case of Lost Passport, Theft, or Medical Emergency</span>
            </h4>
            <ol className="space-y-1.5 list-decimal list-inside text-slate-300 leading-relaxed">
              <li>
                File an official Police Report (FIR / Constat) immediately to support emergency travel certificate and insurance reimbursement claims.
              </li>
              <li>
                Contact your home nation’s Embassy or Consulate in {selectedCountry.capital} for an emergency replacement travel passport.
              </li>
              <li>
                Lock your credit and debit cards via your mobile banking application immediately.
              </li>
              <li>
                Notify your travel medical insurance provider's 24-hour emergency assistance hotline prior to inpatient hospital admissions.
              </li>
            </ol>
          </div>

          {/* Official Disclaimer */}
          <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800 text-[11px] text-slate-500 flex items-start space-x-2">
            <Info className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
            <p>
              WanderGuide provides verified contact numbers for informational support and does not dispatch emergency services. In immediate life-threatening situations, dial local emergency services directly.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-950 p-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl"
          >
            Close Emergency Panel
          </button>
        </div>
      </div>
    </div>
  );
};
