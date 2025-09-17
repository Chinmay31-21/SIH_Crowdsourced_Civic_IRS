import React from 'react';

export const TricolorWave = () => {
  return (
    <div className="fixed bottom-16 left-0 right-0 z-40 pointer-events-none">
      <svg 
        viewBox="0 0 390 60" 
        className="w-full h-12"
        preserveAspectRatio="none"
      >
        {/* Orange wave */}
        <path 
          d="M0,35 Q195,5 390,35 L390,60 L0,60 Z" 
          fill="#ff5c00"
          fillOpacity="0.8"
        />
        {/* White wave */}
        <path 
          d="M0,45 Q195,15 390,45 L390,60 L0,60 Z" 
          fill="#ffffff"
          fillOpacity="0.9"
        />
        {/* Green wave */}
        <path 
          d="M0,50 Q195,25 390,50 L390,60 L0,60 Z" 
          fill="#006911"
          fillOpacity="0.8"
        />
      </svg>
    </div>
  );
};