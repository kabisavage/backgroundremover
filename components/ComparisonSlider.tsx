
import React, { useState } from 'react';

interface ComparisonSliderProps {
  original: string;
  processed: string;
}

export const ComparisonSlider: React.FC<ComparisonSliderProps> = ({ original, processed }) => {
  const [sliderPos, setSliderPos] = useState(50);

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = 'touches' in e 
      ? e.touches[0].clientX - rect.left 
      : (e as React.MouseEvent).clientX - rect.left;
    const pos = (x / rect.width) * 100;
    setSliderPos(Math.min(100, Math.max(0, pos)));
  };

  return (
    <div 
      className="relative w-full aspect-video rounded-3xl overflow-hidden cursor-ew-resize select-none"
      onMouseMove={handleMove}
      onTouchMove={handleMove}
    >
      <div className="absolute inset-0 checkerboard"></div>
      
      {/* Original Image (Right) */}
      <img 
        src={original} 
        alt="Original" 
        className="absolute inset-0 w-full h-full object-contain" 
      />

      {/* Processed Image (Left) */}
      <div 
        className="absolute inset-0 overflow-hidden" 
        style={{ width: `${sliderPos}%` }}
      >
        <img 
          src={processed} 
          alt="Processed" 
          className="absolute inset-0 w-full h-full object-contain bg-white" 
          style={{ width: `calc(100% * 100 / ${sliderPos})` }}
        />
      </div>

      {/* Slider Bar */}
      <div 
        className="absolute top-0 bottom-0 w-1 bg-white shadow-lg pointer-events-none"
        style={{ left: `${sliderPos}%`, transform: 'translateX(-50%)' }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-xl">
          <div className="flex gap-1">
            <div className="w-0.5 h-3 bg-slate-400"></div>
            <div className="w-0.5 h-3 bg-slate-400"></div>
          </div>
        </div>
      </div>
    </div>
  );
};
