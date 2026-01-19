
export interface MovieTechnicalData {
  codec: 'AV1' | 'HEVC' | 'H.264';
  hdrType: 'Dolby Vision' | 'HDR10' | 'SDR';
  bitrate: string;
  resolution: string;
  decoding: 'Hardware' | 'Software';
  audioFormat?: string;
  audioChannels?: string;
  audioCodec?: string;
}

export interface Movie {
  id: string;
  tmdbId?: number;
  title: string;
  releaseDate: string;
  genres: string[];
  description: string;
  rating: number;
  bannerUrl: string;
  thumbnailUrl: string;
  videoUrl?: string;
  year: number;
  watchedProgress?: number;
  lastWatched?: string;
  category: 'movie' | 'tv' | 'kdrama' | 'anime' | 'cloud';
  cloudSource?: 'google' | 'onedrive';
  techData?: MovieTechnicalData;
}

export type NavTab = 'Home' | 'Library' | 'Watch' | 'Settings';

export interface CloudConnection {
  provider: 'google' | 'onedrive';
  isConnected: boolean;
  isIndexing: boolean;
  fileCount: number;
  lastSync?: string;
}

export interface SearchFilters {
  genre: string | null;
  year: number | null;
  minRating: number | null;
}

export type RowID = 'recentlyPlayed' | 'newReleases' | 'cloudStreams' | 'mustWatch';

export interface HomeScreenRow {
  id: RowID;
  title: string;
  enabled: boolean;
}
