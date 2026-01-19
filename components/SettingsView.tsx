
import React, { useState, useRef } from 'react';
import { 
  ChevronRight, Library, Play, Monitor, LayoutGrid, GripVertical, Eye, EyeOff,
  Database, Combine, Trash2, Gift, Users, Vote, Bug
} from 'lucide-react';
import { HomeScreenRow } from '../types';
import HapticButton from './HapticButton';

interface SettingsViewProps {
  onNavigate: (tab: 'Library' | 'Watch' | 'Home') => void;
  onToggleDebug: () => void;
  homeScreenRows: HomeScreenRow[];
  onLayoutChange: (newLayout: HomeScreenRow[]) => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ onNavigate, onToggleDebug, homeScreenRows, onLayoutChange }) => {
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);
  const dragItemNode = useRef<HTMLDivElement | null>(null);

  const handleClearCache = () => {
    localStorage.clear();
    alert("Metadata cache cleared successfully!");
    window.location.reload();
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    dragItemNode.current = e.currentTarget;
    dragItemNode.current.addEventListener('dragend', handleDragEnd);
    setDraggedItemIndex(index);
    if ('vibrate' in navigator) navigator.vibrate(15);
  };
  
  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, targetIndex: number) => {
    if (draggedItemIndex === null || draggedItemIndex === targetIndex) return;
    const newRows = [...homeScreenRows];
    const draggedItem = newRows.splice(draggedItemIndex, 1)[0];
    newRows.splice(targetIndex, 0, draggedItem);
    setDraggedItemIndex(targetIndex);
    onLayoutChange(newRows);
  };

  const handleDragEnd = () => {
    if (dragItemNode.current) {
      dragItemNode.current.removeEventListener('dragend', handleDragEnd);
      setDraggedItemIndex(null);
      dragItemNode.current = null;
      if ('vibrate' in navigator) navigator.vibrate(5);
    }
  };

  const handleToggleRow = (id: string) => {
    const newRows = homeScreenRows.map(row => 
      row.id === id ? { ...row, enabled: !row.enabled } : row
    );
    onLayoutChange(newRows);
  };

  return (
    <div className="w-full min-h-screen pt-28 pb-56 px-8 space-y-16 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-center py-8">
        <h1 className="text-xl font-black italic uppercase tracking-tighter text-white">Console Settings</h1>
      </div>

      {/* Home Screen Layout */}
      <div className="space-y-7">
        <h3 className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em] pl-8">Home Screen Layout</h3>
        <div className="bg-zinc-900/50 rounded-[3.5rem] border border-white/5 overflow-hidden backdrop-blur-3xl">
          {homeScreenRows.map((row, index) => (
             <div
               key={row.id}
               draggable
               onDragStart={(e) => handleDragStart(e, index)}
               onDragEnter={(e) => handleDragEnter(e, index)}
               className={`flex items-center justify-between px-8 py-5 group transition-all duration-300 ${draggedItemIndex === index ? 'bg-white/10 scale-105 shadow-2xl' : 'bg-transparent'} ${!row.enabled ? 'opacity-40' : ''}`}
             >
                <div className="flex items-center gap-6">
                   <GripVertical size={24} className="text-zinc-600 cursor-grab group-active:cursor-grabbing" />
                   <span className="text-base font-bold text-zinc-300 uppercase tracking-tight">{row.title}</span>
                </div>
                <HapticButton haptic="light" onClick={() => handleToggleRow(row.id)}>
                   {row.enabled ? <Eye size={22} className="text-zinc-400" /> : <EyeOff size={22} className="text-zinc-600" />}
                </HapticButton>
             </div>
          ))}
        </div>
      </div>

      {/* Basic Section */}
      <div className="space-y-7">
        <h3 className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em] pl-8">System Architecture</h3>
        <div className="bg-zinc-900/50 rounded-[3.5rem] border border-white/5 overflow-hidden backdrop-blur-3xl">
          <SettingsItem icon={<Library size={22} />} label="Library Management" onClick={() => onNavigate('Library')} haptic="medium"/>
          <SettingsItem icon={<Monitor size={22} />} label="Player Interface" onClick={() => {}} haptic="light"/>
          <SettingsItem icon={<Database size={22} />} label="Clear Local Cache" onClick={handleClearCache} haptic="error"/>
          <SettingsItem icon={<Bug size={22} />} label="Developer Probes" onClick={onToggleDebug} haptic="heavy" isLast/>
        </div>
      </div>

      {/* Community Section */}
      <div className="space-y-7">
        <h3 className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em] pl-8">Community Node</h3>
        <div className="bg-zinc-900/50 rounded-[3.5rem] border border-white/5 overflow-hidden backdrop-blur-3xl">
          <SettingsItem icon={<Users size={22} />} label="Invite Friends" onClick={() => {}} haptic="medium" />
          <SettingsItem icon={<Vote size={22} />} label="Feature Requests" onClick={() => {}} haptic="medium" isLast/>
        </div>
      </div>
    </div>
  );
};

const SettingsItem: React.FC<{ 
  icon: React.ReactNode; 
  label: string; 
  onClick: () => void;
  haptic?: any;
  isLast?: boolean;
}> = ({ icon, label, onClick, haptic, isLast }) => (
  <HapticButton 
    haptic={haptic}
    onClick={onClick}
    className={`w-full px-8 py-7 flex items-center justify-between active:bg-white/5 transition-colors group ${!isLast ? 'border-b border-white/5' : ''}`}
  >
    <div className="flex items-center gap-6">
      <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 group-hover:text-white transition-all shadow-xl relative overflow-hidden glass-shine-fast">
        {icon}
      </div>
      <span className="text-base font-bold text-zinc-300 group-hover:text-white uppercase tracking-tight">{label}</span>
    </div>
    <ChevronRight className="text-zinc-700 group-hover:text-white transition-colors" size={24} />
  </HapticButton>
);

export default SettingsView;
