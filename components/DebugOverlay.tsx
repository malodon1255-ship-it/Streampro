
import React, { useState, useEffect } from 'react';
import { Terminal, Activity, Database, Cpu, Wifi, X, Trash2, Bug } from 'lucide-react';
import { Movie, CloudConnection } from '../types';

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
  const [fps, setFps] = useState(60);
  const [memory, setMemory] = useState('0 MB');
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    if (!isOpen) return;

    const startTime = Date.now();
    const uptimeInterval = setInterval(() => {
      setUptime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    // Simple FPS simulation for web
    let lastTime = performance.now();
    let frames = 0;
    const fpsLoop = () => {
      frames++;
      const now = performance.now();
      if (now >= lastTime + 1000) {
        setFps(Math.round((frames * 1000) / (now - lastTime)));
        frames = 0;
        lastTime = now;
      }
      if (isOpen) requestAnimationFrame(fpsLoop);
    };
    requestAnimationFrame(fpsLoop);

    // Memory simulation (Chrome only)
    const memInterval = setInterval(() => {
      if ((performance as any).memory) {
        const used = Math.round((performance as any).memory.usedJSHeapSize / 1048576);
        setMemory(`${used} MB`);
      } else {
        setMemory('N/A');
      }
    }, 2000);

    return () => {
      clearInterval(uptimeInterval);
      clearInterval(memInterval);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] pointer-events-none flex items-start justify-end p-6 animate-in fade-in duration-300">
      <div className="w-72 glass-immersive rounded-[2rem] border border-white/20 p-6 pointer-events-auto space-y-6 shadow-2xl overflow-hidden glass-shine animate-in slide-in-from-right-10 duration-500">
        <div className="absolute inset-0 glass-reflection opacity-10" />
        
        {/* Header */}
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2">
            <Bug size={16} className="text-amber-400" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Console Probe</span>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-full bg-white/5 hover:bg-white/10 text-zinc-500 transition-colors"
          >
            <X size={14} />
          </button>
        </div>

        {/* System Stats */}
        <div className="space-y-4 relative z-10">
          <DebugRow 
            icon={<Activity size={12} />} 
            label="Framerate" 
            value={`${fps} FPS`} 
            color={fps > 55 ? 'text-emerald-400' : 'text-amber-400'}
          />
          <DebugRow 
            icon={<Cpu size={12} />} 
            label="Heap Memory" 
            value={memory} 
          />
          <DebugRow 
            icon={<Terminal size={12} />} 
            label="Uptime" 
            value={`${uptime}s`} 
          />
          <DebugRow 
            icon={<Wifi size={12} />} 
            label="Connection" 
            value={navigator.onLine ? 'Online' : 'Offline'} 
            color={navigator.onLine ? 'text-emerald-400' : 'text-red-400'}
          />
        </div>

        <div className="h-[1px] bg-white/5" />

        {/* State Monitoring */}
        <div className="space-y-4 relative z-10">
          <h4 className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">State Data</h4>
          <DebugRow 
            icon={<Database size={12} />} 
            label="Library Count" 
            value={`${movies.length} Units`} 
          />
          <DebugRow 
            label="Active Interface" 
            value={activeTab} 
          />
          <div className="space-y-2">
            <div className="text-[8px] font-bold text-zinc-500 uppercase">Cloud Nodes</div>
            {cloudConnections.map(c => (
              <div key={c.provider} className="flex items-center justify-between bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                <span className="text-[9px] font-black uppercase tracking-tight text-zinc-400">{c.provider}</span>
                <div className={`w-1.5 h-1.5 rounded-full ${c.isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-700'}`} />
              </div>
            ))}
          </div>
        </div>

        {/* Action Bar */}
        <div className="pt-2 relative z-10">
          <button 
            onClick={() => { localStorage.clear(); window.location.reload(); }}
            className="w-full py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-red-500/20 transition-all active:scale-95"
          >
            <Trash2 size={12} />
            Hard Reset Cache
          </button>
        </div>
      </div>
    </div>
  );
};

const DebugRow: React.FC<{ 
  icon?: React.ReactNode; 
  label: string; 
  value: string; 
  color?: string;
}> = ({ icon, label, value, color = 'text-white/90' }) => (
  <div className="flex items-center justify-between text-[10px] font-medium">
    <div className="flex items-center gap-2 text-zinc-500 uppercase tracking-tight">
      {icon}
      <span>{label}</span>
    </div>
    <span className={`font-mono font-black ${color}`}>{value}</span>
  </div>
);

export default DebugOverlay;
