
import React, { useState, useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import tw from 'twrnc';
import { Terminal, Activity, Database, Cpu, Wifi, X, Trash2, Bug } from 'lucide-react-native';
import { Movie, CloudConnection } from '../types';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface DebugOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  movies: Movie[];
  cloudConnections: CloudConnection[];
  activeTab: string;
}

const DebugOverlay: React.FC<DebugOverlayProps> = ({ 
  isOpen, 
  onClose, 
  movies, 
  cloudConnections, 
  activeTab 
}) => {
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    if (!isOpen) return;

    const startTime = Date.now();
    const uptimeInterval = setInterval(() => {
      setUptime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => {
      clearInterval(uptimeInterval);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCacheReset = () => {
    AsyncStorage.clear();
    // Note: In a real app, you'd trigger a reload via dev-menu or a state update.
    alert("Cache cleared. Please restart the app.");
    onClose();
  };

  return (
    <View style={tw`absolute inset-0 z-50`}>
       <Pressable style={tw`absolute inset-0 bg-black/50`} onPress={onClose} />
       <View style={tw`absolute top-16 right-4 w-72 bg-zinc-900 rounded-3xl border border-white/10 p-6 gap-6`}>
        <View style={tw`flex-row items-center justify-between`}>
          <View style={tw`flex-row items-center gap-2`}>
            <Bug size={16} color="#f59e0b" />
            <Text style={tw`text-xs font-black uppercase tracking-widest text-white`}>Console Probe</Text>
          </View>
          <Pressable onPress={onClose} style={tw`p-1 rounded-full bg-white/5`}>
            <X size={14} color="#a1a1aa" />
          </Pressable>
        </View>

        <View style={tw`gap-4`}>
          <DebugRow icon={<Terminal size={12} color="#a1a1aa" />} label="Uptime" value={`${uptime}s`} />
        </View>

        <View style={tw`h-px bg-white/5`} />

        <View style={tw`gap-4`}>
          <Text style={tw`text-xs font-black text-zinc-500 uppercase tracking-widest`}>State Data</Text>
          <DebugRow icon={<Database size={12} color="#a1a1aa" />} label="Library Count" value={`${movies.length} Units`} />
          <DebugRow label="Active Interface" value={activeTab} />
          <View style={tw`gap-2`}>
            <Text style={tw`text-xs font-bold text-zinc-500 uppercase`}>Cloud Nodes</Text>
            {cloudConnections.map(c => (
              <View key={c.provider} style={tw`flex-row items-center justify-between bg-white/5 px-3 py-1.5 rounded-lg border border-white/5`}>
                <Text style={tw`text-xs font-black uppercase tracking-tight text-zinc-400`}>{c.provider}</Text>
                <View style={tw`w-1.5 h-1.5 rounded-full ${c.isConnected ? 'bg-emerald-400' : 'bg-zinc-700'}`} />
              </View>
            ))}
          </View>
        </View>

        <View style={tw`pt-2`}>
          <Pressable 
            onPress={handleCacheReset}
            style={tw`w-full py-3 rounded-xl bg-red-500/10 border border-red-500/20 flex-row items-center justify-center gap-2`}
          >
            <Trash2 size={12} color="#f87171" />
            <Text style={tw`text-xs font-black uppercase tracking-widest text-red-400`}>Hard Reset Cache</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const DebugRow: React.FC<{ 
  icon?: React.ReactNode; 
  label: string; 
  value: string; 
  color?: string;
}> = ({ icon, label, value, color = 'text-white/90' }) => (
  <View style={tw`flex-row items-center justify-between text-xs`}>
    <View style={tw`flex-row items-center gap-2 text-zinc-500`}>
      {icon}
      <Text style={tw`uppercase tracking-tight text-zinc-500`}>{label}</Text>
    </View>
    <Text style={tw.style(`font-mono font-black`, color)}>{value}</Text>
  </View>
);

export default DebugOverlay;
