
import 'react-native-gesture-handler';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
// FIX: Import Image from react-native
import { SafeAreaView, ScrollView, View, ActivityIndicator, Text, StatusBar, StyleSheet, Image } from 'react-native';
import tw from 'twrnc';
import MovieHero from './components/MovieHero';
import MovieCard from './components/MovieCard';
import BottomNav from './components/BottomNav';
import MovieDetails from './components/MovieDetails';
import FullLibrary from './components/FullLibrary';
import SettingsView from './components/SettingsView';
import SearchHeader from './components/SearchHeader';
import SearchOverlay from './components/SearchOverlay';
import Toast, { ToastType } from './components/Toast';
import HapticButton from './components/HapticButton';
import DebugOverlay from './components/DebugOverlay';
import { MOVIES as INITIAL_MOVIES } from './data';
import { Movie, NavTab, CloudConnection, HomeScreenRow, RowID } from './types';
import { MetadataService } from './services/metadataService';
import { LayoutService } from './services/layoutService';
import { ChevronRight } from 'lucide-react-native';

const App: React.FC = () => {
  const [isInitializing, setIsInitializing] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTab>('Home');
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDebugOpen, setIsDebugOpen] = useState(false);
  
  const [movies, setMovies] = useState<Movie[]>(INITIAL_MOVIES);
  const [isScanning, setIsScanning] = useState(false);
  const [scanningFile, setScanningFile] = useState('');
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);
  const [cloudConnections, setCloudConnections] = useState<CloudConnection[]>([
    { provider: 'google', isConnected: false, isIndexing: false, fileCount: 0 },
    { provider: 'onedrive', isConnected: false, isIndexing: false, fileCount: 0 }
  ]);
  const [homeScreenRows, setHomeScreenRows] = useState<HomeScreenRow[]>([]);
  const mainScrollRef = React.useRef<ScrollView>(null);

  useEffect(() => {
    let isMounted = true;
    const initApp = async () => {
      const layout = await LayoutService.getLayout();
      setHomeScreenRows(layout);
      
      const criticalAssets = INITIAL_MOVIES.slice(0, 4).map(m => m.bannerUrl).filter(Boolean) as string[];
      await Promise.all(criticalAssets.map(uri => Image.prefetch(uri)));

      await new Promise(r => setTimeout(r, 1500));
      
      if (isMounted) setIsInitializing(false);
    };
    initApp();
    return () => { isMounted = false; };
  }, []);

  const handleLayoutChange = (newLayout: HomeScreenRow[]) => {
    setHomeScreenRows(newLayout);
    LayoutService.saveLayout(newLayout);
    showToast("Home layout saved", "success");
  };

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    setToast({ message, type });
  }, []);

  const handleToggleCloud = useCallback(async (provider: 'google' | 'onedrive') => {
    const conn = cloudConnections.find(c => c.provider === provider);
    if (conn?.isConnected) {
      setMovies(prev => prev.filter(m => m.cloudSource !== provider));
      setCloudConnections(prev => prev.map(c => c.provider === provider ? { ...c, isConnected: false, fileCount: 0 } : c));
      return;
    }

    setIsScanning(true);
    setCloudConnections(prev => prev.map(c => c.provider === provider ? { ...c, isConnected: true, isIndexing: true } : c));
    
    try {
      const filenames = await MetadataService.discoverCloudFiles(provider);
      const enrichedMovies: Movie[] = [];
      for (const filename of filenames) {
        setScanningFile(filename);
        const result = await MetadataService.scanFile(filename, provider);
        enrichedMovies.push(result);
      }

      setMovies(prev => [...prev, ...enrichedMovies]);
      setCloudConnections(prev => prev.map(c => c.provider === provider ? { ...c, isIndexing: false, fileCount: enrichedMovies.length } : c));
    } catch (e) {
      showToast("Sync encountered an issue", "error");
    } finally {
      setIsScanning(false);
      setScanningFile('');
    }
  }, [cloudConnections, showToast]);

  const handleHomeClick = useCallback(() => {
    setSelectedMovie(null);
    setSelectedGenre(null);
    setIsSearchOpen(false);
    setActiveTab('Home');
    mainScrollRef.current?.scrollTo({ y: 0, animated: true });
  }, []);

  const filteredMoviesByRow = useMemo(() => ({
    recentlyPlayed: movies.filter(m => m.watchedProgress && m.watchedProgress > 0 && m.lastWatched).sort((a, b) => new Date(b.lastWatched!).getTime() - new Date(a.lastWatched!).getTime()),
    newReleases: movies.filter(m => m.category === 'movie'),
    cloudStreams: movies.filter(m => m.category === 'cloud'),
    mustWatch: movies.filter(m => m.category === 'tv'),
    watchlist: movies.filter(m => m.watchedProgress !== undefined && m.watchedProgress > 0),
  }), [movies]);
  
  const rowDataMap: Record<RowID, { title: string; data: Movie[], action?: () => void }> = {
    recentlyPlayed: { title: "Recently Played", data: filteredMoviesByRow.recentlyPlayed, action: () => setActiveTab('Watch') },
    newReleases: { title: "New Releases", data: filteredMoviesByRow.newReleases, action: () => setActiveTab('Library') },
    cloudStreams: { title: "Cloud Streams", data: filteredMoviesByRow.cloudStreams, action: () => setActiveTab('Library') },
    mustWatch: { title: "Must-Watch TV", data: filteredMoviesByRow.mustWatch, action: () => setActiveTab('Library') },
  };

  const renderTabContent = useCallback(() => {
    switch (activeTab) {
      case 'Library': return <FullLibrary movies={movies} onSelectMovie={setSelectedMovie} selectedGenre={selectedGenre} onSetGenre={setSelectedGenre} cloudConnections={cloudConnections} onToggleCloud={handleToggleCloud} isScanning={isScanning} scanningFile={scanningFile} />;
      case 'Settings': return <SettingsView onNavigate={setActiveTab} onToggleDebug={() => setIsDebugOpen(!isDebugOpen)} homeScreenRows={homeScreenRows} onLayoutChange={handleLayoutChange} />;
      default:
        return (
          <>
            <MovieHero movies={movies.slice(0, 4)} onSelectMovie={setSelectedMovie} />
            <View style={tw`mt-8 gap-12 pb-44 bg-[#09090b]`}>
              {homeScreenRows.map(rowConfig => {
                if (!rowConfig.enabled) return null;
                const row = rowDataMap[rowConfig.id];
                if (!row || row.data.length === 0) return null;

                return (
                  <View key={rowConfig.id} style={tw`pl-6 pr-4`}>
                    <View style={tw`flex-row items-center justify-between mb-5 pr-2`}>
                      <Text style={tw`text-xl font-black tracking-tight text-white/90 uppercase italic`}>{row.title}</Text>
                      <HapticButton onPress={row.action} style={tw`p-1.5 rounded-full`}>
                        <ChevronRight size={18} color="rgba(255,255,255,0.7)" />
                      </HapticButton>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={tw`gap-4`} style={tw`-mx-6 px-6`}>
                      {row.data.map(movie => <MovieCard key={movie.id} movie={movie} onPress={() => setSelectedMovie(movie)} />)}
                    </ScrollView>
                  </View>
                )
              })}
            </View>
          </>
        );
    }
  }, [activeTab, movies, selectedGenre, cloudConnections, isScanning, scanningFile, filteredMoviesByRow, handleToggleCloud, homeScreenRows]);

  if (isInitializing) {
    return (
      <View style={tw`flex-1 items-center justify-center bg-[#09090b] p-8`}>
        <StatusBar barStyle="light-content" />
        <View style={tw`items-center gap-8`}>
          <ActivityIndicator size="large" color="#e4e4e7" />
          <View style={tw`items-center gap-2`}>
            <View style={tw`w-48 h-1 bg-zinc-900 rounded-full overflow-hidden`}>
               <View style={tw`h-full bg-zinc-400 w-full`} />
            </View>
            <Text style={tw`text-[10px] font-black tracking-[0.5em] text-zinc-600`}>SYNCING ENGINE</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <SearchHeader onSearch={setSearchQuery} onClose={() => setIsSearchOpen(false)} isSearching={isScanning} />
      {isSearchOpen && <SearchOverlay isOpen={isSearchOpen} initialQuery={searchQuery} onClose={() => setIsSearchOpen(false)} onSelectMovie={setSelectedMovie} />}
      {selectedMovie && <MovieDetails movie={selectedMovie} onClose={() => setSelectedMovie(null)} />}
      <DebugOverlay isOpen={isDebugOpen} onClose={() => setIsDebugOpen(false)} movies={movies} cloudConnections={cloudConnections} activeTab={activeTab} />
      
      <ScrollView ref={mainScrollRef} style={styles.container} showsVerticalScrollIndicator={false}>
          {renderTabContent()}
      </ScrollView>

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} onHomeClick={handleHomeClick} />
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090b',
  },
});

export default App;
