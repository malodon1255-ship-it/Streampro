
import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronLeft, X, Loader2 } from 'lucide-react';
import { Movie } from '../types';

interface SearchHeaderProps {
  onSearch: (query: string) => void;
  onClose: () => void;
  isSearching?: boolean;
}

const SearchHeader: React.FC<SearchHeaderProps> = ({ onSearch, onClose, isSearching }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const [showPlaceholder, setShowPlaceholder] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const triggerRigidHaptic = () => {
    if ('vibrate' in navigator) {
      navigator.vibrate(15);
    }
  };

  const handleToggle = () => {
    if (!isExpanded) {
      triggerRigidHaptic();
      setIsExpanded(true);
      setTimeout(() => setShowPlaceholder(true), 400);
    } else {
      handleClose();
    }
  };

  const handleClose = () => {
    setIsExpanded(false);
    setShowPlaceholder(false);
    setQuery('');
    onSearch('');
    onClose();
  };

  useEffect(() => {
    if (isExpanded && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isExpanded]);

  return (
    <div 
      className={`fixed z-[210] transition-all duration-700 cubic-bezier(0.16, 1, 0.3, 1) ${
        isExpanded 
          ? 'left-6 right-6 h-16' 
          : 'right-7 w-16 h-16'
      }`}
      style={{ top: isExpanded ? '54px' : '64px' }}
    >
      <div 
        className={`relative w-full h-full glass-immersive rounded-full overflow-hidden transition-all duration-500 shadow-2xl glass-shine-fast animate-pulse-glow ${
          isExpanded ? 'px-8' : 'px-0'
        }`}
      >
        <div className="absolute inset-0 glass-reflection opacity-30 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-white/5 pointer-events-none" />
        
        <div className="flex items-center w-full h-full relative z-10">
          <button 
            onClick={handleToggle}
            className={`flex items-center justify-center transition-all duration-500 ease-out shrink-0 ${
              isExpanded ? 'w-10 h-10 -ml-4' : 'w-16 h-16'
            }`}
          >
            <div className={`relative transition-transform duration-500 ${isExpanded ? 'rotate-90' : 'rotate-0'}`}>
              <div className={`transition-opacity duration-300 ${isExpanded ? 'opacity-0 scale-50' : 'opacity-100 scale-100'}`}>
                <Search size={28} strokeWidth={2.5} className="text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]" />
              </div>
              <div className={`absolute inset-0 transition-opacity duration-300 flex items-center justify-center ${isExpanded ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
                <ChevronLeft size={28} strokeWidth={2.5} className="text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]" />
              </div>
            </div>
          </button>

          <div className={`flex-1 transition-all duration-500 overflow-hidden flex items-center ${isExpanded ? 'opacity-100 ml-6' : 'opacity-0 w-0'}`}>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                onSearch(e.target.value);
              }}
              placeholder={showPlaceholder ? "Search content..." : ""}
              className={`w-full bg-transparent border-none text-white text-lg font-medium focus:outline-none placeholder:text-zinc-500 transition-all duration-700 ${
                showPlaceholder ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              }`}
            />
            
            {(isSearching || query.length > 0) && (
              <div className="flex items-center gap-5 animate-in fade-in zoom-in duration-300 ml-4">
                {isSearching && <Loader2 size={18} className="text-zinc-400 animate-spin" />}
                {query.length > 0 && (
                  <button 
                    onClick={() => { setQuery(''); onSearch(''); }}
                    className="p-2 rounded-full bg-white/10 text-zinc-400 hover:text-white active:scale-90 transition-all"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchHeader;
