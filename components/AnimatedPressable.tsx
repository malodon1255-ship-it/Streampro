
import React from 'react';
import { Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import Animated, { useSharedValue, withSpring, useAnimatedStyle } from 'react-native-reanimated';

interface AnimatedPressableProps extends PressableProps {
  children: React.ReactNode;
  scale?: number;
  style?: StyleProp<ViewStyle>;
}

const AnimatedPressable: React.FC<AnimatedPressableProps> = ({ children, style, scale = 0.95, ...props }) => {
  const scaleValue = useSharedValue(1);

  const handlePressIn = () => {
    scaleValue.value = withSpring(scale, { damping: 15, stiffness: 400 });
  };
  
  const handlePressOut = () => {
    scaleValue.value = withSpring(1);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
  }));

  return (
    <Pressable 
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      {...props}
    >
      <Animated.View style={[style, animatedStyle]}>
         {children}
      </Animated.View>
    </Pressable>
  );
};

export default AnimatedPressable;
