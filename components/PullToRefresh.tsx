
import React, { useState, useRef } from 'react';
import { RefreshCw } from 'lucide-react';

interface PullToRefreshProps {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
}

const PullToRefresh: React.FC<PullToRefreshProps> = ({ onRefresh, children }) => {
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(0);
  const threshold = 90;

  const handleTouchStart = (e: React.TouchEvent) => {
    // Only start pull if we are at the top of the scroll
    if (window.scrollY <= 0) {
      startY.current = e.touches[0].pageY;
    } else {
      startY.current = 0;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (startY.current === 0 || refreshing) return;

    const currentY = e.touches[0].pageY;
    const diff = currentY - startY.current;

    if (diff > 0) {
      // Add resistance and clamp the visual pull distance
      const resistance = 0.4;
      const dampedDiff = diff * resistance;
      setPullDistance(Math.min(dampedDiff, threshold + 30));
      
      // Prevent browser scroll when pulling down at the top
      if (diff > 5 && e.cancelable) {
        e.preventDefault();
      }
    }
  };

  const handleTouchEnd = async () => {
    if (pullDistance >= threshold && !refreshing) {
      setRefreshing(true);
      setPullDistance(threshold); // Hold at threshold while refreshing
      
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
        setPullDistance(0);
      }
    } else {
      setPullDistance(0);
    }
    startY.current = 0;
  };

  return (
    <div 
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative w-full"
      style={{ 
        transform: pullDistance > 0 ? `translateY(${pullDistance}px)` : 'none',
        transition: refreshing ? 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)' : 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      {/* 3D Refresh Indicator */}
      <div 
        className="absolute left-0 right-0 -top-24 flex items-center justify-center z-50 pointer-events-none"
        style={{ 
          opacity: Math.min(pullDistance / 40, 1),
          transform: `scale(${Math.min(pullDistance / threshold, 1.1)}) translateY(${pullDistance * 0.2}px)`,
        }}
      >
        <div className="relative">
          {/* Main 3D Pod */}
          <div className={`
            w-14 h-14 rounded-full bg-gradient-to-br from-zinc-700 to-black 
            border border-white/20 flex items-center justify-center 
            shadow-[0_15px_30px_rgba(0,0,0,0.8),inset_0_2px_4px_rgba(255,255,255,0.2)]
            transition-transform
            ${refreshing ? 'animate-pulse' : ''}
          `}>
            <RefreshCw 
              size={24} 
              strokeWidth={2.5}
              className={`
                text-white transition-transform duration-75 
                drop-shadow-[2px_3px_2px_rgba(0,0,0,0.8)]
                ${refreshing ? 'animate-spin' : ''}
              `}
              style={{ 
                transform: !refreshing ? `rotate(${pullDistance * 4}deg)` : 'none' 
              }}
            />
          </div>
          
          {/* Outer Glow Ring */}
          <div className={`
            absolute inset-0 rounded-full bg-white/10 blur-xl transition-opacity
            ${pullDistance >= threshold ? 'opacity-100' : 'opacity-0'}
          `} />
        </div>
      </div>

      {children}
    </div>
  );
};

export default PullToRefresh;
