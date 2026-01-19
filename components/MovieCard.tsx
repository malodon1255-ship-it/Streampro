
import React, { useState, memo } from 'react';
import { View, Text, Image, Pressable } from 'react-native';
import { Plus, AlertCircle } from 'lucide-react-native';
import { Movie } from '../types';
import tw from 'twrnc';
import { LinearGradient } from 'expo-linear-gradient';

interface MovieCardProps {
  movie: Movie;
  onPress?: () => void;
}

const MovieCard: React.FC<MovieCardProps> = ({ movie, onPress }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <Pressable style={tw`flex-shrink-0 w-44 gap-2`} onPress={onPress}>
      <View style={tw`aspect-video rounded-2xl overflow-hidden relative border border-white/10`}>
        {!imgError && movie.thumbnailUrl ? (
          <Image 
            source={{ uri: movie.thumbnailUrl }} 
            onError={() => setImgError(true)}
            style={tw`w-full h-full`}
            resizeMode="cover"
          />
        ) : (
          <LinearGradient colors={['#3f3f46', '#09090b']} style={tw`w-full h-full items-center justify-center p-4`}>
             <View style={tw`items-center gap-2`}>
                <View style={tw`w-8 h-8 rounded-full bg-white/5 border border-white/10 items-center justify-center mb-1`}>
                   <AlertCircle size={14} color="#71717a" />
                </View>
                <Text style={tw`text-xs font-black uppercase italic tracking-tighter text-white/40 text-center leading-tight`}>
                  {movie.title}
                </Text>
             </View>
          </LinearGradient>
        )}
        
        {movie.watchedProgress !== undefined && movie.watchedProgress > 0 && (
          <View style={tw`absolute bottom-0 left-0 right-0 h-1 bg-black/40`}>
            <LinearGradient 
              colors={['#a1a1aa', '#e4e4e7', '#ffffff']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={{ width: `${movie.watchedProgress * 100}%`, height: '100%' }}
            />
          </View>
        )}
      </View>
      
      <View style={tw`gap-0.5 px-1`}>
        <Text style={tw`text-zinc-100 font-bold text-sm uppercase tracking-tight italic`} numberOfLines={1}>{movie.title}</Text>
        <View style={tw`flex-row items-center gap-2`}>
          <Text style={tw`text-xs text-zinc-500 font-black uppercase tracking-widest`}>{movie.year}</Text>
        </View>
      </View>
    </Pressable>
  );
};

export default memo(MovieCard);
