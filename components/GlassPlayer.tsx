
import React, { useState, useRef, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator, Modal } from 'react-native';
import { Video, ResizeMode, AVPlaybackStatus, VideoFullscreenUpdateEvent } from 'expo-av';
import { Play, Pause, X, Maximize, FastForward, Rewind } from 'lucide-react-native';
import { Movie } from '../types';
import Slider from '@react-native-community/slider';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

interface GlassPlayerProps {
  movie: Movie;
  onClose: () => void;
}

const PlayerButton: React.FC<{ onPress?: () => void; children: React.ReactNode; style?: object; disabled?: boolean; }> = ({ onPress, children, style, disabled }) => (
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
  const videoRef = useRef<Video>(null);
  const controlsTimeoutRef = useRef<number | null>(null);
  const controlsOpacity = useSharedValue(1);

  const isPlaying = status?.isLoaded && status.isPlaying;
  const duration = status?.isLoaded ? status.durationMillis || 0 : 0;
  const currentTime = status?.isLoaded ? status.positionMillis || 0 : 0;

  const resetControlsTimeout = useCallback(() => {
    setShowControls(true);
    controlsOpacity.value = withTiming(1);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => {
        controlsOpacity.value = withTiming(0);
      }, 4000);
    }
  }, [isPlaying]);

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
  
  const animatedControlsStyle = useAnimatedStyle(() => ({
    opacity: controlsOpacity.value,
  }));

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={true}
      supportedOrientations={['portrait', 'landscape']}
    >
      <Pressable style={styles.container} onPress={resetControlsTimeout}>
        <Video
          ref={videoRef}
          source={{ uri: movie.videoUrl }}
          style={StyleSheet.absoluteFill}
          resizeMode={ResizeMode.CONTAIN}
          shouldPlay
          onPlaybackStatusUpdate={setStatus}
          onFullscreenUpdate={(event: VideoFullscreenUpdateEvent) => {
            if (event.fullscreenUpdate === Video.FULLSCREEN_UPDATE_PLAYER_DID_DISMISS) {
               onClose();
            }
          }}
          useNativeControls={false}
        />
        
        <Animated.View style={[styles.controlsOverlay, animatedControlsStyle]}>
          <View style={styles.topControls}>
            <PlayerButton onPress={onClose}><X size={24} color="white" /></PlayerButton>
            <Text style={styles.movieTitle} numberOfLines={1}>{movie.title}</Text>
            <PlayerButton onPress={() => videoRef.current?.presentFullscreenPlayer()}><Maximize size={20} color="white" /></PlayerButton>
          </View>

          <View style={styles.centerControls}>
              <PlayerButton onPress={() => handleSeek(-10)}><Rewind size={24} color="white" /></PlayerButton>
              <PlayerButton onPress={togglePlay} style={{ width: 80, height: 80 }}>
                {isPlaying ? <Pause size={32} color="white" /> : <Play size={32} color="white" style={{ marginLeft: 4 }}/>}
              </PlayerButton>
              <PlayerButton onPress={() => handleSeek(10)}><FastForward size={24} color="white" /></PlayerButton>
          </View>

          <View style={styles.bottomControls}>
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
                thumbTintColor="#FFFFFF"
              />
              <Text style={styles.timeText}>{formatTime(duration)}</Text>
            </View>
          </View>
        </Animated.View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlsOverlay: {
    ...StyleSheet.absoluteFillObject,
    padding: 24,
    paddingTop: 60,
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0,0,0,0.3)',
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
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  bottomControls: {
    gap: 16,
    paddingBottom: 24,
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
