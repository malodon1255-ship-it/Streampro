
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Image, Pressable, StyleSheet, Dimensions } from 'react-native';
import { Movie } from '../types';
import AnimatedPressable from './AnimatedPressable';
import { Video, ResizeMode } from 'expo-av';
import tw from 'twrnc';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

interface MovieHeroProps {
  movies: Movie[];
  onSelectMovie?: (movie: Movie) => void;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const MovieHero: React.FC<MovieHeroProps> = ({ movies, onSelectMovie }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const opacity = useSharedValue(1);
  const translateY = useSharedValue(0);
  // FIX: Replace NodeJS.Timeout with ReturnType<typeof setTimeout> for browser/RN compatibility.
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const movie = movies[currentIndex];

  const nextSlide = () => {
    opacity.value = withTiming(0, { duration: 500 });
    translateY.value = withTiming(20, { duration: 500 });

    if (timerRef.current) clearTimeout(timerRef.current);

    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % movies.length);
      opacity.value = withTiming(1, { duration: 700 });
      translateY.value = withTiming(0, { duration: 700 });
    }, 500);
  };

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (!movie.videoUrl) {
      timerRef.current = setTimeout(nextSlide, 8000);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentIndex, movie.videoUrl]);
  
  const animatedContentStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Pressable style={styles.container} onPress={() => onSelectMovie?.(movie)}>
      <Animated.View style={[StyleSheet.absoluteFill, animatedContentStyle]}>
        {movie.videoUrl ? (
          <Video
            key={`hero-vid-${movie.id}`}
            style={StyleSheet.absoluteFill}
            source={{ uri: movie.videoUrl }}
            shouldPlay
            isMuted
            resizeMode={ResizeMode.COVER}
            onPlaybackStatusUpdate={status => {
              if (status.isLoaded && status.didJustFinish) {
                nextSlide();
              }
            }}
          />
        ) : (
          <Image 
            key={`hero-img-${movie.id}`}
            source={{ uri: movie.bannerUrl }} 
            style={tw`w-full h-full`}
          />
        )}
      </Animated.View>

      <View style={tw`absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/30 to-transparent`} />
      <View style={tw`absolute inset-0 bg-gradient-to-b from-zinc-950/50 via-transparent to-transparent`} />

      <Animated.View style={[tw`relative z-10 w-full px-8 items-center text-center gap-5`, animatedContentStyle]}>
        <Text style={tw`text-7xl font-black tracking-tighter uppercase text-white italic leading-none`}>
          {movie.title}
        </Text>
        
        <View style={tw`flex-row items-center gap-3 text-xs font-black uppercase tracking-widest text-zinc-300`}>
          <Text style={tw`text-zinc-300`}>{movie.year}</Text>
          <View style={tw`w-1 h-1 rounded-full bg-zinc-500`} />
          <Text style={tw`text-zinc-300`}>{movie.genres.join(' • ')}</Text>
        </View>

        <View style={tw`flex-row items-center gap-3 pt-4`}>
          {movies.map((_, i) => (
            <AnimatedPressable
              key={i} 
              onPress={(e) => { e.stopPropagation(); setCurrentIndex(i); }}
              style={tw.style(
                `h-2 rounded-full border transition-all duration-700`,
                i === currentIndex 
                  ? 'w-10 bg-white border-white/40' 
                  : 'w-2 bg-white/10 border-white/5'
              )}
            />
          ))}
        </View>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: SCREEN_HEIGHT,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 120,
  },
});

export default MovieHero;
