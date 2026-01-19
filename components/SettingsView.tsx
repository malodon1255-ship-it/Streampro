
import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { ChevronRight, Library, Monitor, Database, Bug, Users, Vote, ArrowUp, ArrowDown, Eye, EyeOff } from 'lucide-react-native';
import { HomeScreenRow, NavTab } from '../types';
import AnimatedPressable from './AnimatedPressable';
import tw from 'twrnc';

interface SettingsViewProps {
  onNavigate: (tab: NavTab) => void;
  onToggleDebug: () => void;
  homeScreenRows: HomeScreenRow[];
  onLayoutChange: (newLayout: HomeScreenRow[]) => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ onNavigate, onToggleDebug, homeScreenRows, onLayoutChange }) => {
  const handleClearCache = () => {
    // In React Native, this would be AsyncStorage.clear()
    alert("Cache cleared. Please restart the app.");
  };
  
  const moveRow = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= homeScreenRows.length) return;
    
    const newRows = [...homeScreenRows];
    const item = newRows.splice(index, 1)[0];
    newRows.splice(newIndex, 0, item);
    onLayoutChange(newRows);
  };

  const handleToggleRow = (id: string) => {
    const newRows = homeScreenRows.map(row => 
      row.id === id ? { ...row, enabled: !row.enabled } : row
    );
    onLayoutChange(newRows);
  };

  return (
    <ScrollView contentContainerStyle={tw`pt-28 pb-56 px-8 gap-16`}>
      <View style={tw`items-center py-8`}>
        <Text style={tw`text-xl font-black italic uppercase tracking-tighter text-white`}>Console Settings</Text>
      </View>

      <View style={tw`gap-7`}>
        <Text style={tw`text-zinc-500 text-xs font-black uppercase tracking-widest pl-8`}>Home Screen Layout</Text>
        <View style={tw`bg-zinc-900/50 rounded-3xl border border-white/5 overflow-hidden`}>
          {homeScreenRows.map((row, index) => (
             <View key={row.id} style={tw.style(`flex-row items-center justify-between px-8 py-5`, !row.enabled && `opacity-40`)}>
                <Text style={tw`text-base font-bold text-zinc-300 uppercase tracking-tight`}>{row.title}</Text>
                <View style={tw`flex-row items-center gap-4`}>
                  <AnimatedPressable onPress={() => moveRow(index, 'up')} disabled={index === 0} style={tw.style(index === 0 && 'opacity-30')}>
                     <ArrowUp size={22} color="#a1a1aa" />
                  </AnimatedPressable>
                   <AnimatedPressable onPress={() => moveRow(index, 'down')} disabled={index === homeScreenRows.length - 1} style={tw.style(index === homeScreenRows.length - 1 && 'opacity-30')}>
                     <ArrowDown size={22} color="#a1a1aa" />
                  </AnimatedPressable>
                  <AnimatedPressable onPress={() => handleToggleRow(row.id)}>
                     {row.enabled ? <Eye size={22} color="#a1a1aa" /> : <EyeOff size={22} color="#6b7280" />}
                  </AnimatedPressable>
                </View>
             </View>
          ))}
        </View>
      </View>

      <View style={tw`gap-7`}>
        <Text style={tw`text-zinc-500 text-xs font-black uppercase tracking-widest pl-8`}>System Architecture</Text>
        <View style={tw`bg-zinc-900/50 rounded-3xl border border-white/5 overflow-hidden`}>
          <SettingsItem icon={<Library size={22} color="#a1a1aa"/>} label="Library Management" onPress={() => onNavigate('Library')} />
          <SettingsItem icon={<Monitor size={22} color="#a1a1aa"/>} label="Player Interface" onPress={() => {}} />
          <SettingsItem icon={<Database size={22} color="#a1a1aa"/>} label="Clear Local Cache" onPress={handleClearCache} />
          <SettingsItem icon={<Bug size={22} color="#a1a1aa"/>} label="Developer Probes" onPress={onToggleDebug} isLast/>
        </View>
      </View>

      <View style={tw`gap-7`}>
        <Text style={tw`text-zinc-500 text-xs font-black uppercase tracking-widest pl-8`}>Community Node</Text>
        <View style={tw`bg-zinc-900/50 rounded-3xl border border-white/5 overflow-hidden`}>
          <SettingsItem icon={<Users size={22} color="#a1a1aa"/>} label="Invite Friends" onPress={() => {}} />
          <SettingsItem icon={<Vote size={22} color="#a1a1aa"/>} label="Feature Requests" onPress={() => {}} isLast/>
        </View>
      </View>
    </ScrollView>
  );
};

const SettingsItem: React.FC<{ icon: React.ReactNode; label: string; onPress: () => void; isLast?: boolean; }> = ({ icon, label, onPress, isLast }) => (
  <Pressable 
    onPress={onPress}
    style={tw.style(`w-full px-8 py-7 flex-row items-center justify-between`, !isLast && `border-b border-white/5`)}
  >
    <View style={tw`flex-row items-center gap-6`}>
      <View style={tw`w-12 h-12 rounded-2xl bg-white/5 border border-white/10 items-center justify-center`}>
        {icon}
      </View>
      <Text style={tw`text-base font-bold text-zinc-300 uppercase tracking-tight`}>{label}</Text>
    </View>
    <ChevronRight color="#6b7280" size={24} />
  </Pressable>
);

export default SettingsView;
