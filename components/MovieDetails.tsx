
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { View, Text, ScrollView, Image, Pressable, ActivityIndicator, Modal, SafeAreaView } from 'react-native';
import { ChevronLeft, Play, Plus, Star, Contrast, Tv2, Radio, AudioLines, Clapperboard as TrailerIcon } from 'lucide-react-native';
import { Movie } from '../types';
import { TRENDING_MOVIES, MOVIES } from '../data';
import MovieCard from './MovieCard';
import GlassPlayer from './GlassPlayer';
import { MetadataService } from '../services/metadataService';
import tw from 'twrnc';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring } from 'react-native-reanimated';
import AnimatedPressable from './AnimatedPressable';

interface MovieDetailsProps {
  movie: Movie;
  onClose: () => void;
}

const TechSpecItem: React.FC<{icon: React.ReactNode, value: string, label: string}> = ({ icon, value, label }) => (
  <View style={tw`bg-white/5 rounded-2xl p-4 flex-col items-start justify-between aspect-[4/3] border border-white/10`}>
    <View style={tw`text-zinc-400`}>{icon}</View>
    <View style={tw`text-left`}>
      <Text style={tw`text-lg font-bold text-white leading-tight`}>{value}</Text>
      <Text style={tw`text-xs font-bold text-zinc-500 uppercase tracking-widest`}>{label}</Text>
    </View>
  </View>
);

const MovieDetails: React.FC<MovieDetailsProps> = ({ movie, onClose }) => {
  const [showPlayer, setShowPlayer] = useState(false);
  const [relatedMovies, setRelatedMovies] = useState<Movie[]>([]);
  const [isLoadingRelated, setIsLoadingRelated] = useState(false);
  const [currentMovie, setCurrentMovie] = useState<Movie>(movie);

  const scrollRef = useRef<ScrollView>(null);
  const scrollY = useSharedValue(0);

  useEffect(() => {
    const fetchRelated = async () => {
      setIsLoadingRelated(true);
      const related = currentMovie.tmdbId ? await MetadataService.fetchRelatedMovies(currentMovie.tmdbId) : [];
      setRelatedMovies(related.length > 0 ? related : TRENDING_MOVIES.filter(m => m.id !== currentMovie.id));
      setIsLoadingRelated(false);
    };
    fetchRelated();
  }, [currentMovie]);
  
  const animatedBannerStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateY: scrollY.value * 0.4 },
        { scale: 1 + scrollY.value * 0.0003 }
      ]
    };
  });

  return (
    <Modal animationType="slide" transparent={true} visible={true}>
      <SafeAreaView style={tw`flex-1 bg-black`}>
        <ScrollView 
          ref={scrollRef}
          onScroll={e => { scrollY.value = e.nativeEvent.contentOffset.y; }}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
        >
          <View style={tw`w-full h-[55vh]`}>
            <Animated.Image 
              source={{ uri: currentMovie.bannerUrl }} 
              style={[tw`w-full h-full`, animatedBannerStyle]}
              resizeMode="cover"
            />
            <View style={tw`absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent`} />
          </View>
          
          <View style={tw`px-6 -mt-24 gap-10 pb-40`}>
            <View style={tw`gap-3`}>
              <Text style={tw`text-4xl font-extrabold tracking-tight text-white leading-[1.1]`}>{currentMovie.title}</Text>
              <View style={tw`flex-row items-center gap-2`}>
                <Text style={tw`text-zinc-500 text-xs font-bold tracking-widest uppercase`}>{currentMovie.year}</Text>
              </View>
            </View>

            <View style={tw`flex-row items-center gap-4`}>
              <AnimatedPressable onPress={() => setShowPlayer(true)} style={tw`flex-grow h-16 rounded-full bg-white/10 items-center justify-center gap-3`}>
                <Play size={24} fill="white" color="white" />
                <Text style={tw`font-black text-white text-lg uppercase tracking-widest`}>Play</Text>
              </AnimatedPressable>
              <AnimatedPressable style={tw`w-16 h-16 rounded-full bg-white/10 items-center justify-center`}>
                <Plus size={28} color="white" />
              </AnimatedPressable>
            </View>

            <View style={tw`gap-6`}>
              <View style={tw`gap-3`}>
                <Text style={tw`text-white/40 text-xs font-bold uppercase tracking-widest`}>Overview</Text>
                <Text style={tw`text-zinc-300 leading-6 text-base font-medium`}>{currentMovie.description}</Text>
              </View>
            </View>

            {currentMovie.techData && (
              <View style={tw`gap-4`}>
                <Text style={tw`text-white/40 text-xs font-bold uppercase tracking-widest`}>Technical Details</Text>
                <View style={tw`flex-row flex-wrap -mx-2`}>
                  <View style={tw`w-1/2 p-2`}><TechSpecItem icon={<Tv2 size={20} color="#a1a1aa"/>} value={currentMovie.techData.resolution.startsWith('3840') ? '4K' : 'HD'} label="Resolution" /></View>
                  <View style={tw`w-1/2 p-2`}><TechSpecItem icon={<Contrast size={20} color="#a1a1aa"/>} value={currentMovie.techData.hdrType} label="HDR Format" /></View>
                  {currentMovie.techData.audioFormat && <View style={tw`w-1/2 p-2`}><TechSpecItem icon={<Radio size={20} color="#a1a1aa"/>} value={currentMovie.techData.audioFormat} label="Audio Format" /></View>}
                  {currentMovie.techData.audioChannels && <View style={tw`w-1/2 p-2`}><TechSpecItem icon={<AudioLines size={20} color="#a1a1aa"/>} value={currentMovie.techData.audioChannels} label="Channels" /></View>}
                </View>
              </View>
            )}

            <View style={tw`gap-4`}>
              <View style={tw`flex-row items-center justify-between`}>
                <Text style={tw`text-white/40 text-xs font-bold uppercase tracking-widest`}>You Might Also Like</Text>
                {isLoadingRelated && <ActivityIndicator color="#a1a1aa"/>}
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={tw`gap-4`} style={tw`-mx-6 px-6`}>
                {relatedMovies.slice(0, 6).map((m) => (
                  <MovieCard key={m.id} movie={m} onPress={() => { setCurrentMovie(m); scrollRef.current?.scrollTo({ y: 0, animated: true }); }} />
                ))}
              </ScrollView>
            </View>
          </View>
        </ScrollView>

        <Pressable onPress={onClose} style={tw`absolute top-14 left-4 w-12 h-12 rounded-full bg-black/50 items-center justify-center`}>
          <ChevronLeft size={24} color="white" />
        </Pressable>
        
        {showPlayer && <GlassPlayer movie={currentMovie} onClose={() => setShowPlayer(false)} />}
      </SafeAreaView>
    </Modal>
  );
};

export default MovieDetails;
