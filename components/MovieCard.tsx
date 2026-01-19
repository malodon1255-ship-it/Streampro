
import React, { useState, memo } from 'react';
import { Plus, AlertCircle } from 'lucide-react';
import { Movie } from '../types';

interface MovieCardProps {
  movie: Movie;
  onClick?: () => void;
}

const MovieCard: React.FC<MovieCardProps> = ({ movie, onClick }) => {
  const [imgError, setImgError] = useState(false);

  const handleAddToWatchlist = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div 
      className="flex-shrink-0 w-44 space-y-2 cursor-pointer group gpu-accelerated"
      onClick={onClick}
    >
      <div className="aspect-[16/10] rounded-2xl overflow-hidden relative shadow-[0_20px_40px_-10px_rgba(0,0,0,0.6)] border border-white/10 transition-all duration-500 group-active:scale-95 glass-shine">
        
        {!imgError && movie.thumbnailUrl ? (
          <img 
            src={movie.thumbnailUrl} 
            alt={movie.title} 
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-zinc-800 to-zinc-950 relative">
             <div className="absolute inset-0 glass-reflection opacity-20" />
             <div className="text-center space-y-2 relative z-10">
                <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-1">
                   <AlertCircle size={14} className="text-zinc-500" />
                </div>
                <h4 className="text-[10px] font-black uppercase italic tracking-tighter text-white/40 leading-tight line-clamp-2">
                  {movie.title}
                </h4>
             </div>
          </div>
        )}

        <div className="absolute inset-0 glass-reflection pointer-events-none opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
        
        <div className={`absolute bottom-3 left-2 flex items-center gap-1.5 z-10 opacity-0 group-active:opacity-100 transition-all duration-300 translate-y-2 group-active:translate-y-0`}>
          {movie.genres.slice(0, 2).map(genre => (
            <div key={genre} className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10">
              <span className="text-[8px] font-bold uppercase tracking-wider text-white/80">{genre}</span>
            </div>
          ))}
        </div>

        <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-white shadow-[0_0_10px_white] border border-white/20" />

        <button 
          onClick={handleAddToWatchlist}
          className="absolute top-2 left-2 w-8 h-8 rounded-full bg-black/60 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-2xl hover:scale-110 active:scale-90 relative overflow-hidden glass-shine-fast"
        >
          <Plus size={16} strokeWidth={3} className="drop-shadow-lg" />
        </button>

        {movie.watchedProgress !== undefined && movie.watchedProgress > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/40">
            <div 
              className="h-full bg-gradient-to-r from-zinc-500 via-zinc-200 to-white shadow-[0_0_12px_white] relative transition-all duration-1000"
              style={{ width: `${movie.watchedProgress * 100}%` }}
            >
              <div className="absolute right-0 top-0 bottom-0 w-1 bg-white shadow-[0_0_15px_white]" />
            </div>
          </div>
        )}
      </div>
      
      <div className="space-y-0.5 px-1">
        <h3 className="text-zinc-100 font-bold text-sm truncate uppercase tracking-tight italic">{movie.title}</h3>
        <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-black uppercase tracking-widest">
          <span>{movie.year}</span>
        </div>
      </div>
    </div>
  );
};

export default memo(MovieCard);
