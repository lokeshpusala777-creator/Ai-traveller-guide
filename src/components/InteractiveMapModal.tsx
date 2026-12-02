import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Destination, Hotel, Restaurant, RentalVehicle } from '../types/travel';
import { X, Layers, MapPin, Building, Utensils, Car, Compass } from 'lucide-react';

interface InteractiveMapModalProps {
  destinations: Destination[];
  hotels: Hotel[];
  restaurants: Restaurant[];
  rentals: RentalVehicle[];
  onClose: () => void;
  onSelectDestination: (dest: Destination) => void;
}

export const InteractiveMapModal: React.FC<InteractiveMapModalProps> = ({
  destinations,
  hotels,
  restaurants,
  rentals,
  onClose,
  onSelectDestination,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  const [activeLayers, setActiveLayers] = useState({
    destinations: true,
    hotels: true,
    restaurants: true,
    rentals: true,
  });

  const [selectedItem, setSelectedItem] = useState<any>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize Leaflet Map
    const map = L.map(mapContainerRef.current, {
      center: [25.0, 55.0],
      zoom: 3,
      minZoom: 2,
      maxZoom: 18,
    });

    mapInstanceRef.current = map;

    // CartoDB Dark Matter tiles for a sleek, dark modern theme
    L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19,
      }
    ).addTo(map);

    // Custom Icons helper
    const createCustomIcon = (color: string, label: string) =>
      L.divIcon({
        className: 'custom-leaflet-marker',
        html: `<div style="pointer-events: none; background-color: ${color}; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 13px; font-weight: bold; border: 2px solid #fff; box-shadow: 0 4px 10px rgba(0,0,0,0.5);">${label}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

    const markerGroup = L.layerGroup().addTo(map);

    // 1. Destinations
    if (activeLayers.destinations) {
      destinations.forEach((dest) => {
        const marker = L.marker([dest.lat, dest.lng], {
          icon: createCustomIcon('#0d9488', '★'),
        });
        marker.bindPopup(`
          <div style="font-family: inherit; min-width: 180px;">
            <img src="${dest.heroImage}" style="width: 100%; height: 90px; object-fit: cover; border-radius: 8px; margin-bottom: 6px;" />
            <strong style="color: #0f172a; font-size: 13px; display: block;">${dest.name}</strong>
            <span style="color: #0d9488; font-size: 11px; font-weight: 600;">${dest.category}</span>
            <p style="color: #475569; font-size: 11px; margin: 4px 0 6px 0;">${dest.shortIntro.substring(0, 80)}...</p>
            <div style="font-size: 11px; font-weight: bold; color: #0f172a;">${dest.city}, ${dest.countryName}</div>
          </div>
        `);
        marker.on('click', () => setSelectedItem({ ...dest, type: 'destination' }));
        markerGroup.addLayer(marker);
      });
    }

    // 2. Hotels
    if (activeLayers.hotels) {
      hotels.forEach((hotel) => {
        const marker = L.marker([hotel.lat, hotel.lng], {
          icon: createCustomIcon('#0284c7', '🏨'),
        });
        marker.bindPopup(`
          <div style="font-family: inherit; min-width: 170px;">
            <img src="${hotel.image}" style="width: 100%; height: 80px; object-fit: cover; border-radius: 8px; margin-bottom: 6px;" />
            <strong style="color: #0f172a; font-size: 12px; display: block;">${hotel.name}</strong>
            <span style="color: #0284c7; font-size: 11px; font-weight: bold;">$${hotel.pricePerNightUSD}/night · ${hotel.category}</span>
          </div>
        `);
        marker.on('click', () => setSelectedItem({ ...hotel, type: 'hotel' }));
        markerGroup.addLayer(marker);
      });
    }

    // 3. Restaurants
    if (activeLayers.restaurants) {
      restaurants.forEach((r) => {
        const marker = L.marker([r.lat, r.lng], {
          icon: createCustomIcon('#d97706', '🍴'),
        });
        marker.bindPopup(`
          <div style="font-family: inherit; min-width: 160px;">
            <strong style="color: #0f172a; font-size: 12px; display: block;">${r.name}</strong>
            <span style="color: #d97706; font-size: 11px; font-weight: bold;">${r.cuisine} (${r.priceTier})</span>
            <p style="color: #475569; font-size: 11px; margin-top: 4px;">${r.specialty}</p>
          </div>
        `);
        marker.on('click', () => setSelectedItem({ ...r, type: 'restaurant' }));
        markerGroup.addLayer(marker);
      });
    }

    // Clean up
    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [activeLayers, destinations, hotels, restaurants]);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="relative w-full max-w-6xl h-[88vh] bg-slate-900 border border-slate-750 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header Bar */}
        <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between z-10">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white font-serif tracking-tight">
                Interactive World Travel Map
              </h2>
              <p className="text-[11px] text-slate-400">
                Explore destinations, verified hotels, and culinary hotspots on OpenStreetMap
              </p>
            </div>
          </div>

          {/* Layer Filter Toggles */}
          <div className="hidden md:flex items-center space-x-2 text-xs">
            <button
              onClick={() =>
                setActiveLayers((prev) => ({ ...prev, destinations: !prev.destinations }))
              }
              className={`px-3 py-1.5 rounded-lg border flex items-center space-x-1.5 transition ${
                activeLayers.destinations
                  ? 'bg-teal-500/20 text-teal-300 border-teal-500/40'
                  : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Destinations ({destinations.length})</span>
            </button>

            <button
              onClick={() => setActiveLayers((prev) => ({ ...prev, hotels: !prev.hotels }))}
              className={`px-3 py-1.5 rounded-lg border flex items-center space-x-1.5 transition ${
                activeLayers.hotels
                  ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                  : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
            >
              <Building className="w-3.5 h-3.5" />
              <span>Hotels ({hotels.length})</span>
            </button>

            <button
              onClick={() =>
                setActiveLayers((prev) => ({ ...prev, restaurants: !prev.restaurants }))
              }
              className={`px-3 py-1.5 rounded-lg border flex items-center space-x-1.5 transition ${
                activeLayers.restaurants
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>Dining</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Map Canvas */}
        <div className="relative flex-1 w-full bg-slate-950">
          <div ref={mapContainerRef} className="w-full h-full" />

          {/* Floating Selected Card Preview */}
          {selectedItem && selectedItem.type === 'destination' && (
            <div className="absolute bottom-5 left-5 right-5 sm:right-auto sm:max-w-sm bg-slate-900/95 backdrop-blur-md p-4 rounded-2xl border border-teal-500/40 shadow-2xl z-[1000] text-xs">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <span className="text-[10px] uppercase font-bold text-teal-400 block">
                    {selectedItem.category}
                  </span>
                  <h4 className="font-bold text-white text-sm">{selectedItem.name}</h4>
                  <p className="text-slate-400 text-[11px]">
                    {selectedItem.city}, {selectedItem.countryName}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="text-slate-400 hover:text-white p-1"
                >
                  ✕
                </button>
              </div>
              <p className="text-slate-300 line-clamp-2 mb-3">{selectedItem.shortIntro}</p>
              <button
                onClick={() => {
                  onClose();
                  onSelectDestination(selectedItem);
                }}
                className="w-full py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-xl transition"
              >
                Open Full Destination Guide
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
