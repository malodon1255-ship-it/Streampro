
import React, { useState, useEffect, useMemo } from 'react';
import { 
  ChevronLeft, Play, Plus, Star, Contrast, Tv2,
  Clapperboard, Radio, AudioLines, CheckCircle2, Tag,
  Loader2, Clapperboard as TrailerIcon
} from 'lucide-react';
import { Movie } from '../types';
import { TRENDING_MOVIES, MOVIES } from '../data';
import MovieCard from './MovieCard';
import GlassPlayer from './GlassPlayer';
import { MetadataService } from '../services/metadataService';

interface MovieDetailsProps {
  movie: Movie;
  onClose: () => void;
  onSeeAllRelated?: (genre: string) => void;
}

const TechSpecItem: React.FC<{icon: React.ReactNode, value: string, label: string}> = ({ icon, value, label }) => (
  <div className="bg-white/5 rounded-2xl p-4 flex flex-col items-start justify-between aspect-[4/3] border border-white/10 glass-shine relative overflow-hidden">
    <div className="text-zinc-400">{icon}</div>
    <div className="text-left">
      <p className="text-lg font-bold text-white leading-tight">{value}</p>
      <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">{label}</p>
    </div>
  </div>
);

const MovieDetails: React.FC<MovieDetailsProps> = ({ movie, onClose, onSeeAllRelated }) => {
  const [showPlayer, setShowPlayer] = useState(false);
  const [isTrailerMode, setIsTrailerMode] = useState(false);
  const [relatedMovies, setRelatedMovies] = useState<Movie[]>([]);
  const [isLoadingRelated, setIsLoadingRelated] = useState(false);
  const [currentMovie, setCurrentMovie] = useState<Movie>(movie);
  const [scrollTop, setScrollTop] = useState(0);

  const [userRating, setUserRating] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [poppedStar, setPoppedStar] = useState<number | null>(null);
  const [poppingButton, setPoppingButton] = useState<string | null>(null);

  const triggerHaptic = (style: 'selection' | 'medium' = 'selection') => {
    if ('vibrate' in navigator) {
      navigator.vibrate(style === 'selection' ? 5 : 15);
    }
  };

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(event.currentTarget.scrollTop);
  };
  
  const handlePop = (buttonName: string) => {
    setPoppingButton(buttonName);
    setTimeout(() => setPoppingButton(null), 400);
  };

  useEffect(() => {
    const fetchRelated = async () => {
      setIsLoadingRelated(true);
      let tmdbId = currentMovie.tmdbId;

      if (!tmdbId) {
        const meta = await MetadataService.fetchFromTMDB(currentMovie.title, currentMovie.year);
        if (meta?.tmdbId) tmdbId = meta.tmdbId;
      }

      if (tmdbId) {
        const related = await MetadataService.fetchRelatedMovies(tmdbId);
        setRelatedMovies(related.length > 0 ? related : TRENDING_MOVIES.filter(m => m.id !== currentMovie.id));
      } else {
        setRelatedMovies(TRENDING_MOVIES.filter(m => m.id !== currentMovie.id));
      }
      setIsLoadingRelated(false);
    };

    fetchRelated();
  }, [currentMovie]);

  const cast = [
    { name: 'Austin Butler', role: 'Feyd-Rautha', img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop' },
    { name: 'Florence Pugh', role: 'Princess Irulan', img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop' },
    { name: 'Zendaya', role: 'Chani', img: 'https://images.unsplash.com/photo-1531123897727-8f129e16fd3c?w=150&h=150&fit=crop' },
    { name: 'Timothée Chalamet', role: 'Paul Atreides', img: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop' },
    { name: 'Denis Villeneuve', role: 'Director', img: 'https://images.unsplash.com/photo-1521404330291-1d57e8248882?w=150&h=150&fit=crop' }
  ];

  const popularTvShows = useMemo(() => MOVIES.filter(m => m.category === 'tv' || m.id === 'm2'), []);

  const handleClose = () => {
    triggerHaptic();
    onClose();
  };

  const handleStartPlayback = (isTrailer: boolean = false) => {
    triggerHaptic('medium');
    setIsTrailerMode(isTrailer);
    setShowPlayer(true);
  };

  const handleRatingClick = (rating: number) => {
    setUserRating(rating);
    setRatingSubmitted(true);
    setPoppedStar(rating);
    triggerHaptic('medium');
    setTimeout(() => setRatingSubmitted(false), 2500);
    setTimeout(() => setPoppedStar(null), 600);
  };

  return (
    <div 
      className="fixed inset-0 z-[100] bg-black overflow-y-auto animate-in fade-in slide-in-from-bottom-4 duration-400 scroll-smooth no-scrollbar"
      onScroll={handleScroll}
    >
      <div className="relative w-full h-[55vh] overflow-hidden">
        <img 
          src={currentMovie.bannerUrl} 
          alt="" 
          className="w-full h-full object-cover"
          style={{
            transform: `translate3d(0, ${scrollTop * 0.4}px, 0) scale(${1 + (scrollTop * 0.0003)})`,
            willChange: 'transform',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
        <div className="absolute top-0 left-0 right-0 p-6 z-20" style={{ paddingTop: '59px' }}>
          <button onClick={handleClose} className="w-10 h-10 rounded-full glass-immersive flex items-center justify-center text-white active:scale-90 transition-all border-white/20 relative overflow-hidden glass-shine">
            <ChevronLeft size={24} />
          </button>
        </div>
      </div>

      <div className="relative px-6 -mt-24 space-y-10 pb-40">
        
        {/* Immersive Progress Bar */}
        {currentMovie.watchedProgress && currentMovie.watchedProgress > 0 && (
          <div className="pt-4 animate-in fade-in slide-in-from-bottom-3 duration-500">
            <div className="w-full space-y-2">
              <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-zinc-400 px-1">
                <span>{Math.round(currentMovie.watchedProgress * 100)}% Watched</span>
                {/* Assuming a 2-hour movie for remaining time calculation */}
                <span>{Math.round((1 - currentMovie.watchedProgress) * 120)}m remaining</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden relative glass-shine border border-white/10">
                <div
                  className="h-full bg-gradient-to-r from-zinc-400 to-white shadow-[0_0_15px_rgba(255,255,255,0.8)] transition-all duration-1500 ease-out"
                  style={{ width: `${currentMovie.watchedProgress * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <h1 className="text-4xl font-extrabold tracking-tight text-white leading-[1.1]">
            {currentMovie.title}
          </h1>
          <div className="flex items-center gap-2 text-zinc-500 text-[10px] font-bold tracking-widest uppercase">
            <span>{currentMovie.year}</span>
            <span className="w-1 h-1 rounded-full bg-zinc-800" />
            <span>{currentMovie.category}</span>
            <span className="w-1 h-1 rounded-full bg-zinc-800" />
            <span>{currentMovie.techData?.hdrType || 'HDR'}</span>
          </div>
        </div>

        {/* Immersive Play Actions */}
        <div className="flex items-center gap-4">
          <div className="flex-grow flex items-center gap-4">
            <button 
              onClick={() => { handlePop('play'); handleStartPlayback(false); }}
              className={`flex-grow h-16 rounded-full glass-immersive flex items-center justify-center gap-3 font-black text-white transition-all border-white/30 shadow-2xl relative overflow-hidden glass-shine bg-white/10 text-lg uppercase tracking-widest ${poppingButton === 'play' ? 'animate-pop' : ''}`}
            >
              <Play size={24} fill="white" className="drop-shadow-lg" />
              <span>Play</span>
            </button>
            <button 
              onClick={() => { handlePop('trailer'); handleStartPlayback(true); }}
              className={`w-16 h-16 rounded-full glass-immersive flex items-center justify-center text-white transition-all border-white/10 relative overflow-hidden glass-shine-fast shrink-0 ${poppingButton === 'trailer' ? 'animate-pop' : ''}`}
            >
              <TrailerIcon size={24} />
            </button>
          </div>
          <button 
            onClick={() => handlePop('add')}
            className={`w-16 h-16 rounded-full glass-immersive flex items-center justify-center text-white transition-all border-white/10 relative overflow-hidden glass-shine-fast shrink-0 ${poppingButton === 'add' ? 'animate-pop' : ''}`}
          >
            <Plus size={28} />
          </button>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <h3 className="text-white/40 text-[10px] font-bold uppercase tracking-[0.2em]">Overview</h3>
            <p className="text-zinc-300 leading-relaxed text-[15px] font-medium">
              {currentMovie.description}
            </p>
          </div>

          {/* Interactive Rating */}
          <div className="space-y-3 pt-4">
            <h3 className="text-white/40 text-[10px] font-bold uppercase tracking-[0.2em]">Your Rating</h3>
            <div 
              className="flex flex-col items-start space-y-2"
              onMouseLeave={() => setHoverRating(null)}
            >
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={24}
                    className={`cursor-pointer transition-transform duration-200 hover:scale-125 ${poppedStar === star ? 'animate-star-boing' : ''}`}
                    onMouseEnter={() => setHoverRating(star)}
                    onClick={() => handleRatingClick(star)}
                    fill={(hoverRating || userRating || 0) >= star ? '#fbbf24' : 'rgba(255,255,255,0.1)'}
                    stroke={(hoverRating || userRating || 0) >= star ? '#fbbf24' : 'rgba(255,255,255,0.3)'}
                    strokeWidth={1.5}
                  />
                ))}
              </div>
              <div className="h-4">
                {ratingSubmitted && userRating && (
                  <p className="text-emerald-400 text-[10px] font-bold uppercase tracking-widest animate-in fade-in">
                    You rated this {userRating} out of 5
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
        
        {currentMovie.techData && (
          <section className="space-y-4">
            <h3 className="text-white/40 text-[10px] font-bold uppercase tracking-[0.2em]">Technical Details</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <TechSpecItem icon={<Tv2 size={20} />} value={currentMovie.techData.resolution.startsWith('3840') ? '4K' : 'HD'} label="Resolution" />
              <TechSpecItem icon={<Contrast size={20} />} value={currentMovie.techData.hdrType} label="HDR Format" />
              {currentMovie.techData.audioFormat && <TechSpecItem icon={<Radio size={20} />} value={currentMovie.techData.audioFormat} label="Audio Format" />}
              {currentMovie.techData.audioChannels && <TechSpecItem icon={<AudioLines size={20} />} value={currentMovie.techData.audioChannels} label="Channels" />}
            </div>
          </section>
        )}

        <section className="space-y-4">
          <h3 className="text-white/40 text-[10px] font-bold uppercase tracking-[0.2em]">Cast & Crew</h3>
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 -mx-6 px-6">
            {cast.map((person) => (
              <div key={person.name} className="flex-shrink-0 w-24 text-center space-y-2">
                <div className="aspect-square rounded-2xl overflow-hidden border border-white/10">
                  <img src={person.img} alt={person.name} className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-white/90 truncate">{person.name}</p>
                  <p className="text-[9px] font-medium text-white/40 truncate">{person.role}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-white/40 text-[10px] font-bold uppercase tracking-[0.2em]">You Might Also Like</h3>
            {isLoadingRelated && <Loader2 size={12} className="text-zinc-600 animate-spin" />}
          </div>
          <div className="flex gap-4 overflow-x-auto no-scrollbar -mx-6 px-6">
            {relatedMovies.slice(0, 6).map((m) => (
              <div key={m.id} className="shrink-0 w-32">
                <MovieCard movie={m} onClick={() => { setCurrentMovie(m); document.querySelector('.fixed.inset-0.z-\\[100\\]')?.scrollTo({ top: 0, behavior: 'smooth' }); }} />
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h3 className="text-white/40 text-[10px] font-bold uppercase tracking-[0.2em]">Popular TV Shows</h3>
          <div className="flex gap-4 overflow-x-auto no-scrollbar -mx-6 px-6">
            {popularTvShows.map((m) => (
              <div key={m.id} className="shrink-0 w-32">
                <MovieCard movie={m} onClick={() => { setCurrentMovie(m); document.querySelector('.fixed.inset-0.z-\\[100\\]')?.scrollTo({ top: 0, behavior: 'smooth' }); }} />
              </div>
            ))}
          </div>
        </section>
      </div>
      
      {showPlayer && (
        <GlassPlayer
          movie={currentMovie} 
          onClose={() => setShowPlayer(false)} 
          isTrailerMode={isTrailerMode} 
        />
      )}
    </div>
  );
};

export default MovieDetails;
