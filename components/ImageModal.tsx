import React, { useState, useEffect, useCallback, useRef } from 'react';
import CloseIcon from './icons/CloseIcon';
import DownloadIcon from './icons/DownloadIcon';
import ReuseIcon from './icons/ReuseIcon';

interface HistoryItem {
  id: string;
  imageUrl: string;
  originalName?: string;
  originalImageUrl?: string;
}

interface ImageModalProps {
  images?: HistoryItem[];
  initialIndex?: number;
  imageUrl?: string;
  onClose: () => void;
  onDownload?: (imageUrl: string, filename?: string) => void;
  onUse?: (imageUrl: string) => void;
}

// Inline SVGs for navigation
const LeftArrowIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
  </svg>
);

const RightArrowIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
  </svg>
);

const ImageModal: React.FC<ImageModalProps> = ({ 
  images = [], 
  initialIndex = 0, 
  imageUrl, 
  onClose,
  onDownload,
  onUse
}) => {
  // If images array is empty but imageUrl is provided, construct a single-item list
  const activeImages = images.length > 0 
    ? images 
    : imageUrl 
      ? [{ id: 'single', imageUrl, originalName: 'image' }] 
      : [];

  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const activeItem = activeImages[currentIndex] || null;
  const thumbnailContainerRef = useRef<HTMLDivElement>(null);

  // Before/After slider states
  const [comparisonMode, setComparisonMode] = useState<boolean>(false);
  const [sliderPosition, setSliderPosition] = useState<number>(50);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Reset slider position when activeItem changes and ensure comparisonMode is false if originalImage is absent
  useEffect(() => {
    setSliderPosition(50);
    if (!activeItem || !activeItem.originalImageUrl) {
      setComparisonMode(false);
    }
  }, [currentIndex, activeItem]);

  // Navigate to previous image
  const handlePrev = useCallback(() => {
    if (activeImages.length <= 1) return;
    setCurrentIndex(prev => (prev === 0 ? activeImages.length - 1 : prev - 1));
  }, [activeImages.length]);

  // Navigate to next image
  const handleNext = useCallback(() => {
    if (activeImages.length <= 1) return;
    setCurrentIndex(prev => (prev === activeImages.length - 1 ? 0 : prev + 1));
  }, [activeImages.length]);

  // Handle keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, handlePrev, handleNext]);

  // Scroll active thumbnail into view
  useEffect(() => {
    if (thumbnailContainerRef.current) {
      const activeThumb = thumbnailContainerRef.current.querySelector(`[data-index="${currentIndex}"]`);
      if (activeThumb) {
        activeThumb.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center'
        });
      }
    }
  }, [currentIndex]);

  // Slider dragging logic
  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const position = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(position);
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    handleMove(e.clientX);
  }, [handleMove]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    setIsDragging(true);
    if (e.touches[0]) {
      handleMove(e.touches[0].clientX);
    }
  }, [handleMove]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      handleMove(e.clientX);
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging) return;
      if (e.touches[0]) {
        handleMove(e.touches[0].clientX);
      }
    };
    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging, handleMove]);

  if (!activeItem) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/95 flex flex-col justify-between z-50 p-4 md:p-6"
      onClick={onClose}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center w-full max-w-7xl mx-auto z-10 py-2 border-b border-gray-850 pb-3">
        <div className="flex flex-col text-center sm:text-left">
          <span className="text-gray-400 text-xs uppercase tracking-wider font-semibold">
            {activeImages.length > 1 ? `Ảnh ${currentIndex + 1} / ${activeImages.length}` : 'Chi tiết ảnh'}
          </span>
          <span className="text-white text-sm font-medium truncate max-w-xs md:max-w-md mt-0.5">
            {activeItem.originalName || 'Không có tên'}
          </span>
        </div>

        {/* Comparison Switcher */}
        {activeItem.originalImageUrl && (
          <div className="flex items-center gap-1 bg-gray-900 border border-gray-800 rounded-full p-1 shadow-inner" onClick={(e) => e.stopPropagation()}>
            <button 
              onClick={() => setComparisonMode(false)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${!comparisonMode ? 'bg-purple-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
            >
              Ảnh kết quả
            </button>
            <button 
              onClick={() => setComparisonMode(true)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${comparisonMode ? 'bg-purple-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
            >
              So sánh Trước/Sau
              <span className="bg-purple-900/50 text-[10px] text-purple-300 px-1 rounded">Mới</span>
            </button>
          </div>
        )}

        <button 
          onClick={onClose}
          className="bg-gray-800 text-white rounded-full p-2.5 hover:bg-gray-700 transition-all shadow-lg active:scale-95 self-center sm:self-auto"
          aria-label="Đóng"
        >
          <CloseIcon className="w-5 h-5" />
        </button>
      </div>

      {/* Main View Area */}
      <div className="relative flex-grow flex items-center justify-center max-w-7xl w-full mx-auto my-4">
        {/* Previous Button */}
        {activeImages.length > 1 && (
          <button
            onClick={(e) => { e.stopPropagation(); handlePrev(); }}
            className="absolute left-2 md:left-4 z-20 bg-gray-900/80 hover:bg-purple-600 hover:text-white text-gray-300 rounded-full p-3 transition-all active:scale-95 shadow-xl border border-gray-800"
          >
            <LeftArrowIcon className="w-6 h-6" />
          </button>
        )}

        {/* Central Display */}
        {comparisonMode && activeItem.originalImageUrl ? (
          <div 
            ref={containerRef}
            className="relative max-w-full max-h-[65vh] md:max-h-[70vh] select-none overflow-hidden rounded-lg border border-gray-800 shadow-2xl cursor-ew-resize animate-zoom-in"
            onMouseDown={handleMouseDown}
            onTouchStart={handleTouchStart}
            onClick={(e) => e.stopPropagation()}
          >
            {/* After Image (Background) */}
            <img 
              src={activeItem.imageUrl} 
              alt="After processing" 
              className="max-w-full max-h-[65vh] md:max-h-[70vh] object-contain pointer-events-none" 
            />
            <div className="absolute right-4 bottom-4 bg-purple-900/85 backdrop-blur-sm border border-purple-500/30 px-2 py-1 rounded text-xs text-white font-semibold pointer-events-none select-none shadow">
              SAU (Mới)
            </div>

            {/* Before Image (Overlay clipped on the right) */}
            <img 
              src={activeItem.originalImageUrl} 
              alt="Before processing" 
              className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none" 
              style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
            />
            <div className="absolute left-4 bottom-4 bg-gray-900/85 backdrop-blur-sm border border-gray-700/30 px-2 py-1 rounded text-xs text-white font-semibold pointer-events-none select-none shadow">
              TRƯỚC (Gốc)
            </div>

            {/* Slider bar */}
            <div 
              className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize pointer-events-none select-none"
              style={{ left: `${sliderPosition}%` }}
            >
              {/* Handle button */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 bg-purple-600 rounded-full border-2 border-white shadow-xl flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-5 h-5 text-white animate-pulse">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0-4.5 4.5M21 7.5H7.5" />
                </svg>
              </div>
            </div>
          </div>
        ) : (
          /* Central Image with simple scale-up anim */
          <div 
            className="relative max-w-full max-h-[65vh] md:max-h-[70vh] flex items-center justify-center animate-zoom-in"
            onClick={(e) => e.stopPropagation()}
          >
            <img 
              src={activeItem.imageUrl} 
              alt={activeItem.originalName || "Generated result"} 
              className="max-w-full max-h-[65vh] md:max-h-[70vh] object-contain rounded-lg shadow-2xl border border-gray-800" 
            />
          </div>
        )}

        {/* Next Button */}
        {activeImages.length > 1 && (
          <button
            onClick={(e) => { e.stopPropagation(); handleNext(); }}
            className="absolute right-2 md:right-4 z-20 bg-gray-900/80 hover:bg-purple-600 hover:text-white text-gray-300 rounded-full p-3 transition-all active:scale-95 shadow-xl border border-gray-800"
          >
            <RightArrowIcon className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Bottom Area (Thumbnails & Actions) */}
      <div 
        className="w-full max-w-5xl mx-auto space-y-4 md:space-y-6 z-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Thumbnails list if there are multiple images */}
        {activeImages.length > 1 && (
          <div className="relative">
            <div 
              ref={thumbnailContainerRef}
              className="flex gap-2.5 overflow-x-auto pb-2 justify-start sm:justify-center scrollbar-thin scrollbar-thumb-gray-800"
            >
              {activeImages.map((img, idx) => (
                <button
                  key={img.id}
                  data-index={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={`relative flex-shrink-0 w-14 h-14 rounded-md overflow-hidden transition-all duration-200 ${
                    idx === currentIndex 
                      ? 'ring-2 ring-purple-500 scale-105 border-transparent' 
                      : 'opacity-50 hover:opacity-100 border border-gray-800'
                  }`}
                >
                  <img src={img.imageUrl} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Actions bar */}
        <div className="flex items-center justify-center gap-4 py-2 border-t border-gray-850">
          {onUse && (
            <button
              onClick={() => { onUse(activeItem.imageUrl); onClose(); }}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-gray-800 hover:bg-purple-600 text-white rounded-lg transition-all active:scale-95 shadow-md border border-gray-700 hover:border-transparent"
            >
              <ReuseIcon className="w-4 h-4" />
              Sử dụng làm ảnh gốc
            </button>
          )}
          
          {onDownload && (
            <button
              onClick={() => onDownload(activeItem.imageUrl, activeItem.originalName)}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-all active:scale-95 shadow-md"
            >
              <DownloadIcon className="w-4 h-4" />
              Tải ảnh này xuống
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageModal;
