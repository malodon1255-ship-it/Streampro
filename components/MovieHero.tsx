
import React, { useState, useEffect, useRef } from 'react';
import { Movie } from '../types';
import HapticButton from './HapticButton';

interface MovieHeroProps {
  movies: Movie[];
  onSelectMovie?: (movie: Movie) => void;
}

const MovieHero: React.FC<MovieHeroProps> = ({ movies, onSelectMovie }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const timerRef = useRef<number | null>(null);

  const movie = movies[currentIndex];

  const nextSlide = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % movies.length);
      setIsTransitioning(false);
    }, 500);
  };

  useEffect(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (!movie.videoUrl) {
      timerRef.current = window.setTimeout(nextSlide, 8000);
    }
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [currentIndex, movie.videoUrl]);

  const handleVideoEnded = () => nextSlide();

  return (
    <div 
      className="relative w-full h-screen overflow-hidden flex flex-col justify-end items-center pb-24 cursor-pointer group"
      onClick={() => onSelectMovie?.(movie)}
    >
      <div className={`absolute inset-0 z-0 transition-opacity duration-1000 ease-in-out ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
        {movie.videoUrl ? (
          <video
            ref={videoRef}
            key={`hero-vid-${movie.id}`}
            className="w-full h-full object-cover"
            autoPlay
            muted
            playsInline
            src={movie.videoUrl}
            onEnded={handleVideoEnded}
          />
        ) : (
          <img 
            key={`hero-img-${movie.id}`}
            src={movie.bannerUrl} 
            alt={movie.title} 
            className="w-full h-full object-cover transition-transform duration-[1.5s] group-active:scale-105"
          />
        )}
        <div className="absolute inset-0 glass-reflection opacity-20 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/50 via-transparent to-transparent" />
      </div>

      {/* Immersive Progress Bar Integration */}
      {movie.watchedProgress !== undefined && movie.watchedProgress > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-1.5 z-20 bg-white/5 overflow-hidden">
          <div 
            className="h-full liquid-seek shadow-[0_0_20px_rgba(255,255,255,0.6)] transition-all duration-[1500ms] ease-out"
            style={{ width: isTransitioning ? '0%' : `${movie.watchedProgress * 100}%` }}
          >
            {/* Leading Glow Point */}
            <div className="absolute right-0 top-0 bottom-0 w-1 bg-white shadow-[0_0_15px_white]" />
          </div>
        </div>
      )}

      <div className={`relative z-10 w-full px-8 flex flex-col items-center text-center space-y-5 transition-all duration-700 ${isTransitioning ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
        <div className="flex items-center gap-3 mb-2">
           {movie.videoUrl && (
             <div className="glass-immersive px-3 py-1.5 rounded-full flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.15)] glass-shine-fast relative overflow-hidden">
               <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,1)]" />
               <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white">Live Canvas</span>
             </div>
           )}
           {movie.watchedProgress !== undefined && movie.watchedProgress > 0 && (
             <div className="glass-immersive px-3 py-1.5 rounded-full flex items-center gap-2 border-white/30 shadow-[0_0_20px_rgba(255,255,255,0.1)] relative overflow-hidden glass-shine-fast">
               <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/80">Resume</span>
             </div>
           )}
        </div>

        <h1 className="text-[14vw] sm:text-7xl font-black tracking-tighter uppercase text-white drop-shadow-[0_15px_15px_rgba(0,0,0,0.8)] italic leading-[0.85] active:scale-95 transition-transform duration-500">
          {movie.title}
        </h1>
        
        <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-zinc-300">
          <span>{movie.year}</span>
          <span className="w-1 h-1 rounded-full bg-zinc-500" />
          <span>{movie.genres.join(' • ')}</span>
        </div>

        <div className="flex items-center gap-2 glass-immersive px-5 py-2 rounded-full shadow-[0_8px_25px_rgba(0,0,0,0.6)] glass-shine-fast relative overflow-hidden">
           <img 
            src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_square_2-d537fb228cf3ded904ef09b136fe3fec72548ebc1fea3fbbd1ad9e36364db38b.svg" 
            className="w-4 h-4" 
            alt="TMDb"
          />
          <span className="text-sm font-black text-white">{movie.rating}</span>
        </div>

        <div className="flex flex-col items-center gap-5 pt-4 w-full max-w-[240px]">
          <div className="flex items-center gap-3">
            {movies.map((_, i) => (
              <HapticButton 
                key={i} 
                haptic="light"
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIndex(i);
                }}
                className={`h-2 rounded-full transition-all duration-700 shadow-[0_4px_8px_rgba(0,0,0,0.5)] border ${
                  i === currentIndex 
                    ? 'w-10 bg-white shadow-[0_0_15px_white] border-white/40' 
                    : 'w-2 bg-white/10 border-white/5'
                }`} 
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieHero;
