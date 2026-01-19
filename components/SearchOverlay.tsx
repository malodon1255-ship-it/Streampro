
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { X, Search, Sparkles, Filter, Loader2, Star, Calendar, Tag, ChevronRight, AlertTriangle } from 'lucide-react';
import { Movie, SearchFilters } from '../types';
import { MOVIES } from '../data';
import MovieCard from './MovieCard';
import { GoogleGenAI, Type } from "@google/genai";

interface SearchOverlayProps {
  isOpen: boolean;
  initialQuery?: string;
  onClose: () => void;
  onSelectMovie: (movie: Movie) => void;
}

const GENRES = ['Action', 'Sci-Fi', 'Drama', 'Thriller', 'Adventure', 'Fantasy', 'Animation'];

const SearchOverlay: React.FC<SearchOverlayProps> = ({ isOpen, initialQuery = '', onClose, onSelectMovie }) => {
  const [query, setQuery] = useState(initialQuery);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({ genre: null, year: null, minRating: null });
  const [results, setResults] = useState<{ matches: string[], recommendations: string[], reasoning: string, cloudMatches: string[] }>({ matches: [], recommendations: [], reasoning: '', cloudMatches: [] });
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const debounceTimer = useRef<number | null>(null);

  const triggerHaptic = (style: 'selection' | 'medium' = 'selection') => {
    if ('vibrate' in navigator) navigator.vibrate(style === 'selection' ? 5 : 15);
  };

  const localSuggestions = useMemo(() => {
    if (query.length < 1) return [];
    const q = query.toLowerCase();
    return MOVIES.filter(m => 
      m.title.toLowerCase().includes(q) || 
      m.genres.some(g => g.toLowerCase().includes(q))
    ).slice(0, 5);
  }, [query]);

  useEffect(() => {
    if (initialQuery !== query) handleSearch(initialQuery);
  }, [initialQuery]);

  const handleSearch = (val: string, currentFilters = filters) => {
    setQuery(val);
    if (debounceTimer.current) window.clearTimeout(debounceTimer.current);
    setSearchError(null);

    if (val.length < 2 && !currentFilters.genre && !currentFilters.year) {
      setResults({ matches: [], recommendations: [], reasoning: '', cloudMatches: [] });
      return;
    }

    debounceTimer.current = window.setTimeout(async () => {
      setIsSearching(true);
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const movieContext = MOVIES.map(m => ({ id: m.id, title: m.title, genres: m.genres, rating: m.rating, year: m.year }));
        
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: `User search: "${val}". Context: ${JSON.stringify(movieContext)}. Return recommendations in JSON.`,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                matches: { type: Type.ARRAY, items: { type: Type.STRING } },
                recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
                reasoning: { type: Type.STRING }
              },
              required: ["matches", "recommendations", "reasoning"]
            }
          }
        });

        const data = JSON.parse(response.text || '{}');
        setResults(data);
      } catch (error) {
        console.error("Search failed:", error);
        setSearchError("AI search failed. Please try again.");
      } finally {
        setIsSearching(false);
      }
    }, 500);
  };

  if (!isOpen) return null;

  const recommendedMovies = MOVIES.filter(m => results.recommendations.includes(m.id));

  return (
    <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-3xl animate-in fade-in duration-300 flex flex-col">
      <div className="px-6 space-y-4" style={{ paddingTop: '139px' }}>
        <button 
          onClick={() => { triggerHaptic(); setShowFilters(!showFilters); }}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-[11px] font-bold tracking-tight transition-all ${showFilters ? 'bg-white text-black' : 'bg-white/10 text-zinc-300'}`}
        >
          <Filter size={14} />
          <span>Refine</span>
        </button>

        {showFilters && (
          <div className="space-y-4 py-2 animate-in slide-in-from-top-2 duration-300">
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {GENRES.map(g => (
                <button 
                  key={g}
                  onClick={() => { triggerHaptic(); setFilters(f => ({...f, genre: f.genre === g ? null : g })); }}
                  className={`shrink-0 px-4 py-2 rounded-xl text-[11px] font-bold transition-all ${filters.genre === g ? 'bg-white text-black' : 'bg-white/5 text-zinc-400'}`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 pb-40 no-scrollbar">
        {query.length === 0 && !filters.genre ? (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-30">
             <Sparkles size={32} className="mb-4" />
             <p className="text-[11px] font-bold uppercase tracking-widest">Discovery Active</p>
          </div>
        ) : (
          <div className="space-y-10">
            {localSuggestions.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500 px-1">Top Results</h2>
                <div className="bg-white/5 rounded-2xl overflow-hidden border border-white/5">
                  {localSuggestions.map(movie => (
                    <button 
                      key={movie.id}
                      onClick={() => onSelectMovie(movie)}
                      className="w-full px-4 py-3 flex items-center justify-between active:bg-white/10 transition-colors border-b border-white/5 last:border-0"
                    >
                      <div className="flex items-center gap-4">
                        <img src={movie.thumbnailUrl} className="w-10 h-10 rounded-lg object-cover" alt="" />
                        <div className="text-left">
                          <h4 className="text-sm font-semibold text-white leading-tight">{movie.title}</h4>
                          <p className="text-[10px] text-zinc-500 font-bold">{movie.year}</p>
                        </div>
                      </div>
                      <ChevronRight size={16} className="text-zinc-600" />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {recommendedMovies.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500 px-1">For You</h2>
                <div className="grid grid-cols-2 gap-4">
                  {recommendedMovies.map((movie) => (
                    <MovieCard key={movie.id} movie={movie} onClick={() => onSelectMovie(movie)} />
                  ))}
                </div>
              </section>
            )}

            {isSearching && (
              <div className="flex justify-center py-10">
                <Loader2 size={20} className="text-zinc-500 animate-spin" />
              </div>
            )}
            
            {searchError && (
              <div className="flex flex-col items-center justify-center text-center py-10 space-y-3">
                <AlertTriangle size={24} className="text-amber-500/50" />
                <p className="text-amber-500/80 text-[10px] font-bold uppercase tracking-widest">{searchError}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchOverlay;
