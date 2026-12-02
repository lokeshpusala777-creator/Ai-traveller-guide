import React, { useEffect, useState } from 'react';
import { DestinationPhoto } from '../types/travel';
import { X, ChevronLeft, ChevronRight, Maximize2, Camera, User, ExternalLink, ShieldCheck } from 'lucide-react';

interface PhotoLightboxProps {
  photos: DestinationPhoto[];
  initialIndex?: number;
  isOpen: boolean;
  onClose: () => void;
  destinationName: string;
}

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  photos,
  initialIndex = 0,
  isOpen,
  onClose,
  destinationName,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex, isOpen]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, photos.length]);

  if (!isOpen || photos.length === 0) return null;

  const currentPhoto = photos[currentIndex] || photos[0];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % photos.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  // Mobile Touch Swipe Handling
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;

    // Minimum swipe threshold 40px
    if (diff > 40) {
      handleNext();
    } else if (diff < -40) {
      handlePrev();
    }
    setTouchStartX(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${destinationName} Full-Screen Gallery`}
      className="fixed inset-0 z-50 bg-[#183C32]/95 backdrop-blur-xl flex flex-col justify-between text-[#F7F5EF] select-none animate-fadeIn"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Bar with Context and Controls */}
      <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-b from-[#183C32] to-transparent z-10 border-b border-[#E8E0D2]/10">
        <div className="flex items-center space-x-3">
          <span className="font-serif text-lg tracking-wide text-[#F7F5EF] font-medium">
            {destinationName}
          </span>
          <span className="text-xs text-[#C4A46A] tracking-wider uppercase border border-[#C4A46A]/30 px-2 py-0.5 rounded">
            {currentPhoto.category}
          </span>
          <span className="text-xs text-[#E8E0D2]/70 font-mono">
            {currentIndex + 1} / {photos.length} Verified Photos
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={onClose}
            aria-label="Close Lightbox"
            className="p-2.5 rounded-full bg-[#262824]/60 hover:bg-[#262824] text-[#F7F5EF] transition-colors border border-[#E8E0D2]/20"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Image Stage */}
      <div className="relative flex-1 flex items-center justify-center p-4 sm:p-8 overflow-hidden">
        {/* Previous Button */}
        <button
          onClick={handlePrev}
          aria-label="Previous photograph"
          className="absolute left-4 sm:left-8 z-20 p-3 rounded-full bg-[#183C32]/80 hover:bg-[#183C32] text-[#F7F5EF] border border-[#E8E0D2]/20 shadow-lg hover:border-[#C4A46A] transition-all"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        {/* Central Active Photograph */}
        <div className="max-w-6xl max-h-[72vh] flex flex-col items-center justify-center">
          <img
            key={currentPhoto.id}
            src={currentPhoto.url}
            alt={currentPhoto.caption}
            className="max-h-[66vh] max-w-full object-contain rounded-lg shadow-2xl transition-opacity duration-300"
          />
        </div>

        {/* Next Button */}
        <button
          onClick={handleNext}
          aria-label="Next photograph"
          className="absolute right-4 sm:right-8 z-20 p-3 rounded-full bg-[#183C32]/80 hover:bg-[#183C32] text-[#F7F5EF] border border-[#E8E0D2]/20 shadow-lg hover:border-[#C4A46A] transition-all"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Bottom Information & Thumbnail Strip */}
      <div className="bg-[#183C32] border-t border-[#E8E0D2]/15 px-6 py-4 flex flex-col gap-3">
        {/* Caption & Attribution Info */}
        <div className="max-w-5xl mx-auto w-full flex flex-col sm:flex-row sm:items-center justify-between text-xs text-[#E8E0D2] gap-2">
          <p className="font-sans text-sm text-[#F7F5EF] max-w-2xl leading-relaxed">
            {currentPhoto.caption}
          </p>

          <div className="flex items-center space-x-4 text-xs text-[#E8E0D2]/80 shrink-0">
            <span className="flex items-center space-x-1">
              <Camera className="w-3.5 h-3.5 text-[#C4A46A]" />
              <span>{currentPhoto.photographer}</span>
            </span>
            <span>·</span>
            <span className="flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>{currentPhoto.source}</span>
            </span>
          </div>
        </div>

        {/* Mini Thumbnail Rail */}
        <div className="max-w-5xl mx-auto w-full flex items-center justify-center space-x-2 overflow-x-auto py-1 scrollbar-none">
          {photos.map((photo, idx) => (
            <button
              key={photo.id}
              onClick={() => setCurrentIndex(idx)}
              aria-label={`View photo ${idx + 1}`}
              className={`relative shrink-0 w-14 h-10 rounded overflow-hidden border transition-all ${
                idx === currentIndex
                  ? 'border-[#C4A46A] ring-2 ring-[#C4A46A]/50 scale-105 opacity-100'
                  : 'border-transparent opacity-50 hover:opacity-80'
              }`}
            >
              <img src={photo.url} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
