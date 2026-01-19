
import React, { useState } from 'react';
import { View, Text, Pressable, Modal, ActivityIndicator, StyleSheet } from 'react-native';
import { Cloud, Check, HardDrive, Share2, Database, ShieldCheck, ExternalLink, X, Clock } from 'lucide-react-native';
import { CloudConnection } from '../types';
import tw from 'twrnc';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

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
    <View style={tw`w-full px-6 py-8 gap-6`}>
      <Modal
        animationType="fade"
        transparent={true}
        visible={!!showLogin}
        onRequestClose={() => setShowLogin(null)}
      >
        <BlurView intensity={90} tint="dark" style={tw`flex-1 items-center justify-center p-8`}>
          <View style={tw`w-full max-w-md bg-zinc-900 border border-white/10 rounded-3xl p-8 gap-8`}>
            <View style={tw`flex-row justify-between items-start`}>
              <View style={tw`gap-2`}>
                <View style={tw`w-16 h-16 rounded-2xl bg-white/5 items-center justify-center border border-white/10 mb-4`}>
                   {showLogin === 'google' ? <Share2 size={32} color="#34d399" /> : <Cloud size={32} color="#60a5fa" />}
                </View>
                <Text style={tw`text-2xl font-black uppercase italic tracking-tighter text-white`}>Sign in to {showLogin === 'google' ? 'Google Drive' : 'OneDrive'}</Text>
                <Text style={tw`text-xs font-bold text-zinc-500 uppercase tracking-widest`}>Authorize CineStream access</Text>
              </View>
              <Pressable onPress={() => setShowLogin(null)} style={tw`p-2`}><X size={24} color="#6b7280" /></Pressable>
            </View>
            
            <View style={tw`gap-4`}>
              <Pressable 
                onPress={confirmLogin}
                style={tw`w-full py-5 rounded-full bg-white flex-row items-center justify-center gap-3`}
              >
                <Text style={tw`text-zinc-950 font-black uppercase italic tracking-tight`}>Connect Account</Text>
                <ExternalLink size={18} color="#09090b" />
              </Pressable>
            </View>
            <Text style={tw`text-xs text-center font-bold text-zinc-600 uppercase tracking-widest`}>Secure OAuth 2.0 Encryption</Text>
          </View>
        </BlurView>
      </Modal>

      <View style={tw`flex-row items-center justify-between mb-2`}>
        <View style={tw`flex-row items-center gap-3`}>
          <View style={tw`w-10 h-10 rounded-xl bg-white/5 items-center justify-center border border-white/10`}>
            <Database size={20} color="#a1a1aa" />
          </View>
          <View>
            <Text style={tw`text-xl font-black italic uppercase tracking-tighter text-white`}>Universal Sources</Text>
            <Text style={tw`text-xs font-bold text-zinc-500 uppercase tracking-widest`}>Connect Libraries</Text>
          </View>
        </View>
      </View>

      {isScanning && (
        <View style={tw`p-6 rounded-3xl bg-indigo-500/10 border border-indigo-500/30 gap-3`}>
          <View style={tw`flex-row items-center justify-between`}>
            <View style={tw`flex-row items-center gap-3`}>
              <ActivityIndicator color="#818cf8" />
              <Text style={tw`text-xs font-black uppercase tracking-widest text-indigo-400`}>Library Sync in Progress...</Text>
            </View>
          </View>
          <Text style={tw`text-xs font-mono text-zinc-400 italic`} numberOfLines={1}>Processing: {scanningFile || 'Preparing...'}</Text>
        </View>
      )}

      <View style={tw`gap-4`}>
        <CloudProviderCard 
          name="Google Drive"
          provider="google"
          icon={<Share2 size={24} color="#34d399" />}
          connection={connections.find(c => c.provider === 'google')!}
          onToggle={() => handleStartConnect('google')}
        />
        <CloudProviderCard 
          name="OneDrive"
          provider="onedrive"
          icon={<Cloud size={24} color="#60a5fa" />}
          connection={connections.find(c => c.provider === 'onedrive')!}
          onToggle={() => handleStartConnect('onedrive')}
        />
      </View>

      <View style={tw`bg-white/5 rounded-3xl p-6 border border-white/5`}>
        <View style={tw`flex-row items-start gap-4`}>
          <View style={tw`p-3 rounded-2xl bg-zinc-400/10 border border-zinc-400/20`}>
            <ShieldCheck size={20} color="#a1a1aa" />
          </View>
          <View style={tw`flex-1 gap-1`}>
            <Text style={tw`text-xs font-bold text-white uppercase tracking-tight`}>Zero-Knowledge Indexing</Text>
            <Text style={tw`text-xs text-zinc-500 font-medium leading-5`}>
              CineStream only accesses video metadata. Your actual cloud credentials never leave this device.
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const CloudProviderCard: React.FC<{
  name: string;
  provider: 'google' | 'onedrive';
  icon: React.ReactNode;
  connection: CloudConnection;
  onToggle: () => void;
}> = ({ name, icon, connection, onToggle }) => {
  return (
    <View style={tw`gap-2`}>
      <Pressable 
        onPress={onToggle}
        style={tw`w-full p-6 rounded-3xl bg-zinc-900/50 border border-white/10 flex-row items-center justify-between`}
      >
        <View style={tw`flex-row items-center gap-5`}>
          <View style={tw`w-14 h-14 rounded-2xl bg-black/40 border border-white/5 items-center justify-center`}>
            {icon}
          </View>
          <View>
            <Text style={tw`text-sm font-black text-white uppercase tracking-widest`}>{name}</Text>
            <Text style={tw`text-xs font-bold text-zinc-500 uppercase tracking-widest`}>
              {connection.isConnected 
                ? connection.isIndexing ? 'Indexing...' : `${connection.fileCount} items`
                : 'Connect'}
            </Text>
          </View>
        </View>
        
        <View style={tw`w-10 h-10 rounded-full items-center justify-center ${connection.isConnected ? 'bg-white/10' : 'bg-white/5 border border-white/5'}`}>
          {connection.isIndexing ? (
            <ActivityIndicator />
          ) : connection.isConnected ? (
            <Check size={18} color="white" />
          ) : (
            <HardDrive size={18} color="#6b7280" />
          )}
        </View>
      </Pressable>
    </View>
  );
};

export default CloudHub;
