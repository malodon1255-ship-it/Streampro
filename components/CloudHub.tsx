
import React, { useState } from 'react';
import { Cloud, Check, Loader2, HardDrive, Share2, Database, ShieldCheck, ExternalLink, X, Clock } from 'lucide-react';
import { CloudConnection } from '../types';

interface CloudHubProps {
  connections: CloudConnection[];
  onToggle: (provider: 'google' | 'onedrive') => void;
  isScanning?: boolean;
  scanningFile?: string;
}

const CloudHub: React.FC<CloudHubProps> = ({ connections, onToggle, isScanning, scanningFile }) => {
  const [showLogin, setShowLogin] = useState<string | null>(null);

  const handleStartConnect = (provider: 'google' | 'onedrive') => {
    const connection = connections.find(c => c.provider === provider);
    if (connection?.isConnected) {
      onToggle(provider); // Disconnect
    } else {
      setShowLogin(provider);
    }
  };

  const confirmLogin = () => {
    if (showLogin) {
      onToggle(showLogin as 'google' | 'onedrive');
      setShowLogin(null);
    }
  };

  return (
    <div className="w-full px-6 py-8 space-y-6">
      {/* Login Modal Simulation */}
      {showLogin && (
        <div className="fixed inset-0 z-[300] bg-black/80 backdrop-blur-xl flex items-center justify-center p-8 animate-in fade-in duration-300">
          <div className="w-full max-w-md bg-zinc-900 border border-white/10 rounded-[3rem] p-8 space-y-8 glass-shine shadow-2xl">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <div className="w-16 h-16 rounded-[1.5rem] bg-white/5 flex items-center justify-center border border-white/10 mb-4">
                   {showLogin === 'google' ? <Share2 size={32} className="text-emerald-400" /> : <Cloud size={32} className="text-blue-400" />}
                </div>
                <h2 className="text-2xl font-black uppercase italic tracking-tighter">Sign in to {showLogin === 'google' ? 'Google Drive' : 'OneDrive'}</h2>
                <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Authorize CineStream to access media files</p>
              </div>
              <button onClick={() => setShowLogin(null)} className="text-zinc-600 hover:text-white p-2"><X size={24}/></button>
            </div>
            
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-4 opacity-50">
                <div className="w-10 h-10 rounded-full bg-zinc-800" />
                <div className="space-y-1">
                  <div className="w-24 h-2 bg-zinc-800 rounded" />
                  <div className="w-16 h-1 bg-zinc-800 rounded" />
                </div>
              </div>
              <button 
                onClick={confirmLogin}
                className="w-full py-5 rounded-[2rem] bg-white text-zinc-950 font-black uppercase italic tracking-tight shadow-[0_0_20px_white] active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                Connect Account <ExternalLink size={18} />
              </button>
            </div>
            <p className="text-[9px] text-center font-bold text-zinc-600 uppercase tracking-widest">Secure OAuth 2.0 Encryption Active</p>
          </div>
        </div>
      )}

      {/* Main UI */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 glass-shine">
            <Database size={20} className="text-zinc-400" />
          </div>
          <div>
            <h2 className="text-xl font-black italic uppercase tracking-tighter text-white">Universal Sources</h2>
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Connect Your Personal Libraries</p>
          </div>
        </div>
      </div>

      {isScanning && (
        <div className="p-6 rounded-3xl bg-indigo-500/10 border border-indigo-500/30 animate-pulse glass-shine space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Loader2 size={16} className="animate-spin text-indigo-400" />
              <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Library Sync in Progress...</span>
            </div>
          </div>
          <p className="text-[9px] font-mono text-zinc-400 truncate tracking-tighter italic">Processing: {scanningFile || 'Preparing metadata engine...'}</p>
          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-400 w-full animate-[liquid-flow_2s_linear_infinite]" style={{ backgroundSize: '200% 100%', backgroundImage: 'linear-gradient(90deg, #818cf8, #ffffff, #818cf8)' }} />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <CloudProviderCard 
          name="Google Drive"
          provider="google"
          icon={<Share2 size={24} className="text-emerald-400" />}
          connection={connections.find(c => c.provider === 'google')!}
          onToggle={() => handleStartConnect('google')}
          colorClass="border-emerald-500/20 shadow-emerald-500/10"
        />
        <CloudProviderCard 
          name="OneDrive"
          provider="onedrive"
          icon={<Cloud size={24} className="text-blue-400" />}
          connection={connections.find(c => c.provider === 'onedrive')!}
          onToggle={() => handleStartConnect('onedrive')}
          colorClass="border-blue-500/20 shadow-blue-500/10"
        />
      </div>

      <div className="bg-white/5 rounded-3xl p-6 border border-white/5 relative overflow-hidden glass-shine">
        <div className="absolute inset-0 glass-reflection opacity-5 pointer-events-none" />
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-2xl bg-zinc-400/10 border border-zinc-400/20">
            <ShieldCheck size={20} className="text-zinc-400" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold text-white uppercase tracking-tight">Zero-Knowledge Indexing</p>
            <p className="text-[10px] text-zinc-500 font-medium leading-relaxed">
              CineStream only accesses video metadata. Your actual cloud credentials never leave this device.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const CloudProviderCard: React.FC<{
  name: string;
  provider: 'google' | 'onedrive';
  icon: React.ReactNode;
  connection: CloudConnection;
  onToggle: () => void;
  colorClass: string;
}> = ({ name, provider, icon, connection, onToggle, colorClass }) => {
  return (
    <div className="space-y-2">
      <button 
        onClick={onToggle}
        className={`group relative w-full p-6 rounded-[2.5rem] bg-zinc-900/50 border transition-all duration-500 flex items-center justify-between text-left active:scale-95 glass-shine ${colorClass} ${connection.isConnected ? 'bg-white/[0.03]' : 'opacity-60 grayscale-[0.5]'}`}
      >
        <div className="flex items-center gap-5">
          <div className={`w-14 h-14 rounded-2xl bg-black/40 border border-white/5 flex items-center justify-center transition-transform group-hover:scale-110 duration-500 shadow-2xl`}>
            {icon}
          </div>
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-widest">{name}</h3>
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
              {connection.isConnected 
                ? connection.isIndexing ? 'Indexing...' : `${connection.fileCount} items synced`
                : 'Connect Source'}
            </p>
          </div>
        </div>
        
        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 ${connection.isConnected ? 'bg-white/10 text-white' : 'bg-white/5 text-zinc-700 border border-white/5'}`}>
          {connection.isIndexing ? (
            <Loader2 size={16} className="animate-spin" />
          ) : connection.isConnected ? (
            <Check size={18} className="drop-shadow-[0_0_8px_white]" />
          ) : (
            <HardDrive size={18} />
          )}
        </div>
      </button>

      {connection.isConnected && (
        <div className="px-6 flex items-center justify-between animate-in fade-in slide-in-from-top-1 duration-300">
          <div className="flex items-center gap-1.5 text-zinc-600">
            <Clock size={10} />
            <span className="text-[8px] font-black uppercase tracking-widest">
              {connection.lastSync ? `Last Sync: ${connection.lastSync}` : 'Never Synced'}
            </span>
          </div>
          {connection.isIndexing && (
             <div className="w-20 h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-400 w-full animate-[liquid-flow_1.5s_linear_infinite]" style={{ backgroundSize: '200% 100%', backgroundImage: 'linear-gradient(90deg, transparent, #fff, transparent)' }} />
             </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CloudHub;
