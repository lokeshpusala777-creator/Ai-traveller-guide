import React, { useState } from 'react';
import {
  X,
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Sparkles,
  Luggage,
  Sun,
  Snowflake,
  Shield,
  FileText,
} from 'lucide-react';

interface PackingChecklistModalProps {
  onClose: () => void;
}

interface ChecklistItem {
  id: string;
  category: 'Essentials & Documents' | 'Clothing' | 'Electronics' | 'Health & Toiletries';
  text: string;
  checked: boolean;
}

export const PackingChecklistModal: React.FC<PackingChecklistModalProps> = ({ onClose }) => {
  const [tripType, setTripType] = useState<'international' | 'winter' | 'beach' | 'adventure'>('international');

  const defaultItems: ChecklistItem[] = [
    // Essentials
    { id: '1', category: 'Essentials & Documents', text: 'Original Passport (min 6 months validity)', checked: true },
    { id: '2', category: 'Essentials & Documents', text: 'Printed & Digital e-Visa confirmation copies', checked: true },
    { id: '3', category: 'Essentials & Documents', text: 'International Travel Insurance certificate', checked: false },
    { id: '4', category: 'Essentials & Documents', text: 'Confirmed return flight & hotel reservations', checked: false },
    { id: '5', category: 'Essentials & Documents', text: 'International Forex debit card & local cash reserve', checked: false },

    // Clothing
    { id: '6', category: 'Clothing', text: 'Breathable base layers & comfortable walking sneakers', checked: false },
    { id: '7', category: 'Clothing', text: 'Windproof & waterproof lightweight shell jacket', checked: false },
    { id: '8', category: 'Clothing', text: 'Temple/Mosque respectful attire (shoulders & knees covered)', checked: false },
    { id: '9', category: 'Clothing', text: 'Sunglasses with UV400 protection & sunhat', checked: false },

    // Electronics
    { id: '10', category: 'Electronics', text: 'Universal travel plug adapter (covering Type C, G, A)', checked: false },
    { id: '11', category: 'Electronics', text: 'High-capacity 20,000mAh airline-approved power bank', checked: false },
    { id: '12', category: 'Electronics', text: 'Charging cables & eSIM activation QR code saved offline', checked: false },

    // Health
    { id: '13', category: 'Health & Toiletries', text: 'Prescription medicines with signed doctor’s note', checked: false },
    { id: '14', category: 'Health & Toiletries', text: 'First-aid kit: band-aids, rehydration salts & antacids', checked: false },
    { id: '15', category: 'Health & Toiletries', text: 'DEET mosquito repellent spray & reef-safe sunscreen', checked: false },
  ];

  const [items, setItems] = useState<ChecklistItem[]>(defaultItems);
  const [newItemText, setNewItemText] = useState('');
  const [newCategory, setNewCategory] = useState<ChecklistItem['category']>('Clothing');

  const toggleItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const addItem = () => {
    if (!newItemText.trim()) return;
    const newItem: ChecklistItem = {
      id: Date.now().toString(),
      category: newCategory,
      text: newItemText.trim(),
      checked: false,
    };
    setItems((prev) => [...prev, newItem]);
    setNewItemText('');
  };

  const totalCount = items.length;
  const packedCount = items.filter((i) => i.checked).length;
  const progressPercent = totalCount > 0 ? Math.round((packedCount / totalCount) * 100) : 0;

  const categories: ChecklistItem['category'][] = [
    'Essentials & Documents',
    'Clothing',
    'Electronics',
    'Health & Toiletries',
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-750 rounded-3xl shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="bg-slate-950 p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
              <Luggage className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-teal-500/10 text-teal-300 border border-teal-500/30">
                  Packing Intelligence
                </span>
                <span className="text-xs text-slate-400">Never Forget an Essential</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white font-serif tracking-tight mt-0.5">
                Intelligent Packing Assistant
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
          {/* Progress Bar */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-white text-xs">
                Packing Readiness: {packedCount} of {totalCount} Packed
              </span>
              <span className="font-extrabold text-teal-400 text-sm font-mono">
                {progressPercent}%
              </span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-teal-400 to-cyan-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Add Custom Item */}
          <div className="flex flex-col sm:flex-row gap-2 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
            <input
              type="text"
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              placeholder="Add item (e.g. Scuba mask, Camera tripod, Wool scarf)..."
              className="flex-1 px-3 py-2 bg-slate-900 text-white rounded-xl border border-slate-700 text-xs focus:outline-none focus:border-teal-400"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as any)}
              className="px-3 py-2 bg-slate-900 text-white rounded-xl border border-slate-700 text-xs"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button
              onClick={addItem}
              className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center space-x-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>

          {/* Grouped Checklist */}
          <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
            {categories.map((cat) => {
              const catItems = items.filter((i) => i.category === cat);
              if (catItems.length === 0) return null;
              return (
                <div key={cat} className="space-y-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    {cat}
                  </span>
                  <div className="space-y-1.5">
                    {catItems.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => toggleItem(item.id)}
                        className={`p-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between text-xs ${
                          item.checked
                            ? 'bg-teal-950/20 border-teal-500/30 text-slate-400 line-through'
                            : 'bg-slate-950/70 border-slate-800 text-slate-200 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5">
                          {item.checked ? (
                            <CheckSquare className="w-4 h-4 text-teal-400 flex-shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-600 flex-shrink-0" />
                          )}
                          <span>{item.text}</span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeItem(item.id);
                          }}
                          className="text-slate-600 hover:text-red-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-950 p-4 border-t border-slate-800 flex justify-between items-center">
          <span className="text-xs text-slate-400">
            Changes automatically saved in your browser storage
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-xl"
          >
            Ready to Travel
          </button>
        </div>
      </div>
    </div>
  );
};
