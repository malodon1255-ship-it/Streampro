
import React, { useState, useMemo, memo } from 'react';
import { Cloud, LayoutGrid } from 'lucide-react';
import { Movie, CloudConnection } from '../types';
import MovieCard from './MovieCard';
import CloudHub from './CloudHub';

interface FullLibraryProps {
  movies: Movie[];
  onSelectMovie: (movie: Movie) => void;
  selectedGenre?: string | null;
  onSetGenre?: (genre: string | null) => void;
  onClearGenre?: () => void;
  cloudConnections: CloudConnection[];
  onToggleCloud: (provider: 'google' | 'onedrive') => void;
  isScanning?: boolean;
  scanningFile?: string;
}

const CATEGORIES = [
  { label: 'All', value: null },
  { label: 'Cloud', value: 'cloud' },
  { label: 'Movies', value: 'movie' },
  { label: 'TV Shows', value: 'tv' },
  { label: 'Action', value: 'Action' },
  { label: 'Sci-Fi', value: 'Sci-Fi' },
];

const FullLibrary: React.FC<FullLibraryProps> = ({ 
  movies, onSelectMovie, selectedGenre, onSetGenre, 
  cloudConnections, onToggleCloud, isScanning, scanningFile
}) => {
  const [showCloudHub, setShowCloudHub] = useState(false);
  const [poppingFilter, setPoppingFilter] = useState<string | null>(null);
  const [isCloudButtonPopping, setIsCloudButtonPopping] = useState(false);

  const triggerHaptic = () => {
    if ('vibrate' in navigator) navigator.vibrate(10);
  };
  
  const handlePop = (setter: React.Dispatch<React.SetStateAction<any>>, value: any) => {
    setter(value);
    setTimeout(() => setter(null), 400);
  };

  const filteredMovies = useMemo(() => {
    if (!selectedGenre) return movies;
    const g = selectedGenre.toLowerCase();
    if (['movie', 'tv', 'cloud'].includes(g)) {
      return movies.filter(m => m.category === selectedGenre);
    }
    return movies.filter(m => m.genres.some(genre => genre.toLowerCase() === g));
  }, [movies, selectedGenre]);

  return (
    <div className="w-full min-h-screen pt-36 pb-44 animate-in fade-in slide-in-from-bottom-2 duration-500 overflow-y-auto gpu-accelerated">
      <div className="px-6 space-y-8">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h1 className="text-4xl font-black italic uppercase tracking-tighter text-white/90">Library</h1>
              <p className="text-zinc-500 text-sm font-medium">Explore your collection</p>
            </div>
            <button 
              onClick={() => { 
                triggerHaptic(); 
                setShowCloudHub(!showCloudHub);
                setIsCloudButtonPopping(true);
                setTimeout(() => setIsCloudButtonPopping(false), 400);
              }}
              className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 relative overflow-hidden glass-shine-fast ${showCloudHub ? 'bg-white text-zinc-950 shadow-[0_0_20px_white]' : 'bg-white/5 text-zinc-400 border border-white/10'} ${isCloudButtonPopping ? 'animate-pop' : ''}`}
            >
              {showCloudHub ? <LayoutGrid size={24} /> : <Cloud size={24} />}
            </button>
          </div>

          {!showCloudHub && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-6 px-6 py-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.label}
                  onClick={() => { 
                    triggerHaptic(); 
                    if(onSetGenre) onSetGenre(cat.value);
                    handlePop(setPoppingFilter, cat.label);
                  }}
                  className={`shrink-0 px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 border ${
                    (selectedGenre === cat.value) || (selectedGenre === null && cat.value === null)
                      ? 'bg-white text-zinc-950 border-white'
                      : 'bg-white/5 text-zinc-400 border-white/10'
                  } ${poppingFilter === cat.label ? 'animate-pop' : ''}`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {showCloudHub ? (
          <CloudHub connections={cloudConnections} onToggle={onToggleCloud} isScanning={isScanning} scanningFile={scanningFile} />
        ) : filteredMovies.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8">
             {filteredMovies.map(movie => (
               <MovieCard key={movie.id} movie={movie} onClick={() => onSelectMovie(movie)} />
             ))}
          </div>
        ) : (
          <div className="py-20 text-center opacity-40">
             <p className="text-zinc-500 font-medium italic">Empty</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(FullLibrary);
