
import React, { memo } from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';
import { Play, Tv, Settings, Home } from 'lucide-react-native';
import { NavTab } from '../types';
import * as Haptics from 'expo-haptics';
import { BlurView } from 'expo-blur';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

interface BottomNavProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  onHomeClick?: () => void;
}

const TABS: NavTab[] = ['Home', 'Library', 'Watch', 'Settings'];

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab, onHomeClick }) => {
  const activeIndex = TABS.indexOf(activeTab);
  const indicatorPosition = useSharedValue(activeIndex * 75);
  const scaleValues = TABS.map(() => useSharedValue(1));

  const handleTabClick = (tab: NavTab, index: number) => {
    if (tab === activeTab) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    scaleValues[index].value = withSpring(0.8, { damping: 15, stiffness: 500 }, () => {
        scaleValues[index].value = withSpring(1);
    });

    if (tab === 'Home') {
      onHomeClick?.();
    } else {
      setActiveTab(tab);
    }
    indicatorPosition.value = withSpring(index * 75, { damping: 18, stiffness: 250 });
  };
  
  const animatedIndicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorPosition.value }],
  }));
  
  const getIcon = (tab: NavTab, isActive: boolean) => {
    const iconProps = {
      size: 24,
      color: isActive ? 'white' : 'rgba(255,255,255,0.4)'
    };
    switch(tab) {
      case 'Home': return <Home {...iconProps} />;
      case 'Library': return <Play {...iconProps} />;
      case 'Watch': return <Tv {...iconProps} />;
      case 'Settings': return <Settings {...iconProps} />;
    }
  };

  return (
    <View style={styles.container}>
      <BlurView intensity={80} tint="dark" style={styles.blurView}>
         <LinearGradient
            colors={['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.02)']}
            style={StyleSheet.absoluteFill}
          />
        <Animated.View style={[styles.indicator, animatedIndicatorStyle]} >
             <View style={styles.indicatorInner} />
        </Animated.View>
        {TABS.map((tab, index) => {
          const isActive = activeTab === tab;
          const animatedIconStyle = useAnimatedStyle(() => ({
             transform: [{ scale: scaleValues[index].value }]
          }));
          return (
            <Pressable
              key={tab}
              onPress={() => handleTabClick(tab, index)}
              style={styles.tab}
            >
              <Animated.View style={animatedIconStyle}>
                 {getIcon(tab, isActive)}
              </Animated.View>
            </Pressable>
          );
        })}
      </BlurView>
      <View style={styles.homeIndicator} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingBottom: 24,
  },
  blurView: {
    width: 300,
    height: 64,
    borderRadius: 32,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  indicator: {
    position: 'absolute',
    height: '100%',
    width: '25%',
    padding: 4,
  },
  indicatorInner: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)'
  },
  tab: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeIndicator: {
    height: 5,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2.5,
    marginTop: 8,
    width: 134,
  },
});

export default memo(BottomNav);
