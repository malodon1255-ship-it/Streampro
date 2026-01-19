
import React, { useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react-native';
import tw from 'twrnc';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';

export type ToastType = 'error' | 'success' | 'info';

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  const translateY = useSharedValue(-100);
  const opacity = useSharedValue(0);

  useEffect(() => {
    translateY.value = withSpring(0, { damping: 15, stiffness: 150 });
    opacity.value = withTiming(1);

    const timer = setTimeout(() => {
      translateY.value = withTiming(-100);
      opacity.value = withTiming(0, undefined, (finished) => {
        if (finished) onClose();
      });
    }, 3000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
      opacity: opacity.value,
    };
  });

  const icons = {
    error: <AlertCircle color="#f87171" size={18} />,
    success: <CheckCircle2 color="#4ade80" size={18} />,
    info: <Info color="#60a5fa" size={18} />,
  };

  const colors = {
    error: 'border-red-500/20',
    success: 'border-emerald-500/20',
    info: 'border-blue-500/20',
  };

  return (
    <Animated.View style={[tw`absolute top-24 self-center z-50`, animatedStyle]}>
      <BlurView intensity={80} tint="dark" style={tw`rounded-full overflow-hidden`}>
        <View style={tw.style(`px-5 py-3 border flex-row items-center gap-3`, colors[type])}>
          {icons[type]}
          <Text style={tw`text-xs font-black uppercase tracking-widest text-white/90`}>{message}</Text>
          <Pressable onPress={onClose} style={tw`p-1`}>
            <X size={14} color="rgba(255,255,255,0.4)" />
          </Pressable>
        </View>
      </BlurView>
    </Animated.View>
  );
};

export default Toast;
