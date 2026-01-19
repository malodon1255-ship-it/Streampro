
import React, { useState, useEffect, useMemo, useRef } from 'react';
// FIX: Added Modal to react-native imports.
import { View, Text, Pressable, ScrollView, TextInput, ActivityIndicator, Image, StyleSheet, SafeAreaView, Modal } from 'react-native';
import { X, Search, Sparkles, Filter, Loader2, Star, Calendar, Tag, ChevronRight, AlertTriangle } from 'lucide-react-native';
import { Movie, SearchFilters } from '../types';
import { MOVIES } from '../data';
import { GoogleGenAI, Type } from "@google/genai";
import tw from 'twrnc';
import { BlurView } from 'expo-blur';
import AnimatedPressable from './AnimatedPressable';
// FIX: Imported MovieCard component.
import MovieCard from './MovieCard';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMovie: (movie: Movie) => void;
}

const GENRES = ['Action', 'Sci-Fi', 'Drama', 'Thriller', 'Adventure', 'Fantasy', 'Animation'];

const SearchOverlay: React.FC<SearchOverlayProps> = ({ isOpen, onClose, onSelectMovie }) => {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({ genre: null, year: null, minRating: null });
  const [results, setResults] = useState<{ recommendations: string[] }>({ recommendations: [] });
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  // FIX: Replaced NodeJS.Timeout with ReturnType<typeof setTimeout> for React Native compatibility.
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const localSuggestions = useMemo(() => {
    if (query.length < 2) return [];
    const q = query.toLowerCase();
    return MOVIES.filter(m => m.title.toLowerCase().includes(q)).slice(0, 5);
  }, [query]);

  const handleSearch = (val: string) => {
    setQuery(val);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    setSearchError(null);

    if (val.length < 2) {
      setResults({ recommendations: [] });
      return;
    }

    debounceTimer.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const movieContext = MOVIES.map(m => ({ id: m.id, title: m.title, genres: m.genres }));
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: `User search: "${val}". Available movies: ${JSON.stringify(movieContext)}. Return JSON with "recommendations" which is an array of movie IDs.`,
          config: { responseMimeType: "application/json", responseSchema: { type: Type.OBJECT, properties: { recommendations: { type: Type.ARRAY, items: { type: Type.STRING } } } } }
        });
        const data = JSON.parse(response.text || '{}');
        setResults(data);
      } catch (error) {
        setSearchError("AI search failed. Please try again.");
      } finally {
        setIsSearching(false);
      }
    }, 500);
  };
  
  const recommendedMovies = useMemo(() => MOVIES.filter(m => results.recommendations?.includes(m.id)), [results]);

  return (
    <Modal animationType="fade" transparent={true} visible={isOpen}>
      <BlurView intensity={95} tint="dark" style={tw`flex-1`}>
        <SafeAreaView style={tw`flex-1`}>
          <View style={tw`p-6`}>
            <View style={tw`flex-row items-center bg-white/5 rounded-full px-4`}>
              <Search size={20} color="#a1a1aa" />
              <TextInput
                style={tw`flex-1 h-14 text-white text-lg px-4`}
                placeholder="Search content..."
                placeholderTextColor="#71717a"
                value={query}
                onChangeText={handleSearch}
                autoFocus
              />
              <Pressable onPress={onClose} style={tw`p-2`}>
                <X size={20} color="#a1a1aa" />
              </Pressable>
            </View>
          </View>

          <ScrollView contentContainerStyle={tw`p-6 pt-0 pb-40`}>
            {query.length < 2 ? (
              <View style={tw`h-full items-center justify-center text-center opacity-30 pt-20`}>
                 <Sparkles size={32} color="#a1a1aa" />
                 <Text style={tw`text-xs font-bold uppercase tracking-widest text-zinc-500 mt-4`}>Discovery Active</Text>
              </View>
            ) : (
              <View style={tw`gap-10`}>
                {localSuggestions.length > 0 && (
                  <View style={tw`gap-4`}>
                    <Text style={tw`text-xs font-bold uppercase tracking-widest text-zinc-500 px-1`}>Top Results</Text>
                    <View style={tw`bg-white/5 rounded-2xl`}>
                      {localSuggestions.map(movie => (
                        <Pressable key={movie.id} onPress={() => onSelectMovie(movie)} style={tw`w-full px-4 py-3 flex-row items-center justify-between border-b border-white/5`}>
                          <View style={tw`flex-row items-center gap-4`}>
                            <Image source={{ uri: movie.thumbnailUrl }} style={tw`w-10 h-10 rounded-lg`} />
                            <View>
                              <Text style={tw`text-sm font-semibold text-white leading-tight`}>{movie.title}</Text>
                              <Text style={tw`text-xs text-zinc-500 font-bold`}>{movie.year}</Text>
                            </View>
                          </View>
                          <ChevronRight size={16} color="#71717a" />
                        </Pressable>
                      ))}
                    </View>
                  </View>
                )}

                {recommendedMovies.length > 0 && (
                   <View style={tw`gap-4`}>
                    <Text style={tw`text-xs font-bold uppercase tracking-widest text-zinc-500 px-1`}>For You</Text>
                    <View style={tw`flex-row flex-wrap -mx-2`}>
                      {recommendedMovies.map((movie) => (
                         <View key={movie.id} style={tw`w-1/2 p-2`}>
                            <MovieCard movie={movie} onPress={() => onSelectMovie(movie)} />
                         </View>
                      ))}
                    </View>
                  </View>
                )}

                {isSearching && <ActivityIndicator style={tw`py-10`} color="#a1a1aa"/>}
                {searchError && (
                  <View style={tw`items-center justify-center text-center py-10 gap-3`}>
                    <AlertTriangle size={24} color="rgba(252, 165, 165, 0.5)" />
                    <Text style={tw`text-red-300/80 text-xs font-bold uppercase tracking-widest`}>{searchError}</Text>
                  </View>
                )}
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </BlurView>
    </Modal>
  );
};

export default SearchOverlay;
