
import React, { useState, useMemo, memo } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { Cloud, LayoutGrid } from 'lucide-react-native';
import { Movie, CloudConnection } from '../types';
import MovieCard from './MovieCard';
import CloudHub from './CloudHub';
import tw from 'twrnc';
import AnimatedPressable from './AnimatedPressable';

interface FullLibraryProps {
  movies: Movie[];
  onSelectMovie: (movie: Movie) => void;
  selectedGenre?: string | null;
  onSetGenre?: (genre: string | null) => void;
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

  const filteredMovies = useMemo(() => {
    if (!selectedGenre) return movies;
    const g = selectedGenre.toLowerCase();
    if (['movie', 'tv', 'cloud'].includes(g)) {
      return movies.filter(m => m.category === selectedGenre);
    }
    return movies.filter(m => m.genres.some(genre => genre.toLowerCase() === g));
  }, [movies, selectedGenre]);

  return (
    <View style={tw`w-full min-h-screen pt-36 pb-44`}>
      <View style={tw`px-6 gap-8`}>
        <View style={tw`flex-col gap-3`}>
          <View style={tw`flex-row items-center justify-between`}>
            <View style={tw`gap-1`}>
              <Text style={tw`text-4xl font-black italic uppercase tracking-tighter text-white/90`}>Library</Text>
              <Text style={tw`text-zinc-500 text-sm font-medium`}>Explore your collection</Text>
            </View>
            <AnimatedPressable 
              onPress={() => setShowCloudHub(!showCloudHub)}
              style={tw.style(`w-14 h-14 rounded-2xl items-center justify-center transition-all duration-500`, showCloudHub ? 'bg-white' : 'bg-white/5 border border-white/10')}
            >
              {showCloudHub ? <LayoutGrid size={24} color="#09090b" /> : <Cloud size={24} color="#a1a1aa" />}
            </AnimatedPressable>
          </View>

          {!showCloudHub && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={tw`gap-2 py-2`} style={tw`-mx-6 px-6`}>
              {CATEGORIES.map((cat) => (
                <AnimatedPressable
                  key={cat.label}
                  onPress={() => onSetGenre?.(cat.value)}
                  style={tw.style(`shrink-0 px-5 py-2.5 rounded-2xl border`, 
                    (selectedGenre === cat.value) || (selectedGenre === null && cat.value === null)
                      ? 'bg-white border-white'
                      : 'bg-white/5 border-white/10'
                  )}
                >
                  <Text style={tw.style(`text-xs font-black uppercase tracking-widest`,
                    (selectedGenre === cat.value) || (selectedGenre === null && cat.value === null) ? 'text-zinc-950' : 'text-zinc-400'
                  )}>
                    {cat.label}
                  </Text>
                </AnimatedPressable>
              ))}
            </ScrollView>
          )}
        </View>

        {showCloudHub ? (
          <CloudHub connections={cloudConnections} onToggle={onToggleCloud} isScanning={isScanning} scanningFile={scanningFile} />
        ) : filteredMovies.length > 0 ? (
          <View style={tw`flex-row flex-wrap -mx-2`}>
             {filteredMovies.map(movie => (
               <View key={movie.id} style={tw`w-1/2 p-2`}>
                 <MovieCard movie={movie} onPress={() => onSelectMovie(movie)} />
               </View>
             ))}
          </View>
        ) : (
          <View style={tw`py-20 items-center opacity-40`}>
             <Text style={tw`text-zinc-500 font-medium italic`}>Empty</Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default memo(FullLibrary);
