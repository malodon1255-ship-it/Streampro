
import React, { useState, useRef } from 'react';
import { View, Pressable, TextInput, StyleSheet } from 'react-native';
import { Search, ChevronLeft, X, Loader2 } from 'lucide-react-native';
import tw from 'twrnc';
import { BlurView } from 'expo-blur';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

interface SearchHeaderProps {
  onSearchFocus: () => void;
  isSearching?: boolean;
}

const SearchHeader: React.FC<SearchHeaderProps> = ({ onSearchFocus, isSearching }) => {
  return (
    <View style={tw`absolute top-16 right-7 z-50`}>
      <Pressable 
        onPress={onSearchFocus}
        style={tw`w-16 h-16 rounded-full overflow-hidden`}
      >
        <BlurView intensity={80} tint="dark" style={tw`flex-1 items-center justify-center border border-white/20`}>
          <Search size={28} strokeWidth={2.5} color="white" />
        </BlurView>
      </Pressable>
    </View>
  );
};

export default SearchHeader;
