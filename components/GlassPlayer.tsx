
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator, Platform } from 'react-native';
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';
import { 
  Play, Pause, X, RotateCcw, RotateCw, Lock, MessageCircle, AudioLines, Settings,
  Cast, BookText, PictureInPicture2, Maximize, FastForward, Rewind, Check, Sparkles
} from 'lucide-react-native';
import { Movie } from '../types';
import { MetadataService } from '../services/metadataService';
import { BlurView } from 'expo-blur';
import Slider from '@react-native-community/slider';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, withSpring } from 'react-native-reanimated';

interface GlassPlayerProps {
  movie: Movie;
  onClose: () => void;
  isTrailerMode?: boolean;
}
type ActivePanel = 'settings' | 'subtitles' | 'audio' | null;

// FIX: Refactor PlayerButton to use a defined interface for its props. This resolves type inference issues.
interface PlayerButtonProps {
  onPress?: () => void;
  children: React.ReactNode;
  style?: object;
  disabled?: boolean;
}

const PlayerButton: React.FC<PlayerButtonProps> = ({ onPress, children, style, disabled }) => (
  <Pressable 
    onPress={onPress}
    disabled={disabled}
    style={({ pressed }) => [
      styles.playerButton,
      style,
      pressed && !disabled && { backgroundColor: 'rgba(255,255,255,0.2)' },
      disabled && { opacity: 0.3 }
    ]}
  >
    {children}
  </Pressable>
);

const GlassPlayer: React.FC<GlassPlayerProps> = ({ movie, onClose }) => {
  const [status, setStatus] = useState<AVPlaybackStatus | null>(null);
  const [showControls, setShowControls] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const [analysis, setAnalysis] = useState<{ intro?: { start: number; end: number }; credits?: { start: number } }>({});
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(true);
  
  const videoRef = useRef<Video>(null);
  const controlsTimeoutRef = useRef<number | null>(null);
  
  const isPlaying = status?.isLoaded && status.isPlaying;
  const duration = status?.isLoaded ? status.durationMillis || 0 : 0;
  const currentTime = status?.isLoaded ? status.positionMillis || 0 : 0;

  useEffect(() => {
    MetadataService.analyzeVideoContent(movie.title).then(data => {
      setAnalysis(data);
      setIsLoadingAnalysis(false);
    });
    return () => {
        if(controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current)
    }
  }, [movie.title]);

  const resetControlsTimeout = useCallback(() => {
    if (isLocked) return;
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => setShowControls(false), 4000);
    }
  }, [isPlaying, isLocked]);

  const togglePlay = () => {
    if (!status?.isLoaded) return;
    isPlaying ? videoRef.current?.pauseAsync() : videoRef.current?.playAsync();
    resetControlsTimeout();
  };

  const handleSeek = (seconds: number) => {
    if (!status?.isLoaded) return;
    const newPosition = currentTime + (seconds * 1000);
    videoRef.current?.setPositionAsync(Math.max(0, newPosition));
    resetControlsTimeout();
  };
  
  const formatTime = (millis: number) => {
    if (isNaN(millis) || millis < 0) return "0:00";
    const totalSeconds = Math.floor(millis / 1000);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = Math.floor(totalSeconds % 60);
    if(h > 0) return `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    return `${m}:${String(s).padStart(2,'0')}`;
  };

  const handleSkipIntro = () => analysis.intro && videoRef.current?.setPositionAsync(analysis.intro.end * 1000);

  const showSkipIntro = analysis.intro && currentTime / 1000 > analysis.intro.start && currentTime / 1000 < analysis.intro.end;

  return (
    <View style={styles.container}>
      <Video
        ref={videoRef}
        source={{ uri: movie.videoUrl }}
        style={StyleSheet.absoluteFill}
        resizeMode={ResizeMode.CONTAIN}
        shouldPlay
        onPlaybackStatusUpdate={setStatus}
        useNativeControls={false}
      />
      
      {showControls && !isLocked && (
        <Animated.View style={styles.controlsOverlay}>
          {/* Top Controls */}
          <View style={styles.topControls}>
            <PlayerButton onPress={onClose}><X size={24} color="white" /></PlayerButton>
            <Text style={styles.movieTitle}>{movie.title}</Text>
            <PlayerButton onPress={() => videoRef.current?.presentFullscreenPlayer()}><Maximize size={20} color="white" /></PlayerButton>
          </View>

          {/* Center Controls */}
           <View style={styles.centerControls}>
                <PlayerButton onPress={() => handleSeek(-10)}><Rewind size={24} color="white" /></PlayerButton>
                <PlayerButton onPress={togglePlay} style={{ width: 80, height: 80 }}>
                  {isPlaying ? <Pause size={32} color="white" /> : <Play size={32} color="white" style={{ marginLeft: 4 }}/>}
                </PlayerButton>
                <PlayerButton onPress={() => handleSeek(10)}><FastForward size={24} color="white" /></PlayerButton>
             </View>


          {/* Bottom Controls */}
          <View style={styles.bottomControls}>
            {isLoadingAnalysis && <View style={styles.skipButton}><Sparkles size={14} color="rgba(255,255,255,0.5)" /><Text style={styles.skipText}>Analyzing...</Text></View>}
            {showSkipIntro && <Pressable style={styles.skipButton} onPress={handleSkipIntro}><Text style={styles.skipText}>Skip Intro</Text></Pressable>}
            
            <View style={styles.sliderContainer}>
              <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
              <Slider
                style={{ flex: 1, height: 40 }}
                minimumValue={0}
                maximumValue={duration}
                value={currentTime}
                onSlidingComplete={(value) => videoRef.current?.setPositionAsync(value)}
                minimumTrackTintColor="#FFFFFF"
                maximumTrackTintColor="rgba(255, 255, 255, 0.3)"
                thumbTintColor='transparent' // Hide default thumb
              />
              <Text style={styles.timeText}>{formatTime(duration)}</Text>
            </View>
          </View>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 150,
  },
  controlsOverlay: {
    ...StyleSheet.absoluteFillObject,
    padding: 24,
    paddingTop: 60,
    justifyContent: 'space-between',
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  centerControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  movieTitle: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  bottomControls: {
    gap: 16,
  },
  skipButton: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  skipText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  timeText: {
    color: 'white',
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  playerButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
});

export default GlassPlayer;
