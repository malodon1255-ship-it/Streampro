
import React, { useState } from 'react';
import { Pressable, PressableProps } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { useSharedValue, withSpring } from 'react-native-reanimated';

export type HapticStyle = 'light' | 'medium' | 'heavy' | 'error' | 'success' | 'selection';

interface HapticButtonProps extends PressableProps {
  haptic?: HapticStyle;
  children: React.ReactNode;
  scale?: number;
}

const HapticButton: React.FC<HapticButtonProps> = ({ 
  haptic = 'medium', 
  children, 
  onPress, 
  style,
  scale = 0.95,
  ...props 
}) => {
  const scaleValue = useSharedValue(1);

  const triggerHaptic = (style: HapticStyle) => {
    switch (style) {
      case 'light': Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); break;
      case 'medium': Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); break;
      case 'heavy': Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); break;
      case 'error': Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); break;
      case 'success': Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); break;
      default: Haptics.selectionAsync();
    }
  };

  const handlePressIn = () => {
    scaleValue.value = withSpring(scale, { damping: 15, stiffness: 400 });
  };
  
  const handlePressOut = () => {
    scaleValue.value = withSpring(1, { damping: 15, stiffness: 400 });
  };

  const animatedStyle = {
    transform: [{ scale: scaleValue }],
  };

  return (
    <Pressable 
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={(e) => {
        triggerHaptic(haptic as HapticStyle);
        if (onPress) onPress(e);
      }}
      {...props}
    >
      <Animated.View style={[style, animatedStyle]}>
         {children}
      </Animated.View>
    </Pressable>
  );
};

export default HapticButton;
