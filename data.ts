
import { Movie } from './types';

const SAMPLE_VIDEO_1 = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
const SAMPLE_VIDEO_2 = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4";
const SAMPLE_VIDEO_3 = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";
const SAMPLE_VIDEO_4 = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4";

export const MOVIES: Movie[] = [
  {
    id: 'm1',
    title: 'The Rip',
    releaseDate: '2026-01-13',
    genres: ['Action', 'Thriller'],
    description: 'Trust frays when a team of Miami cops discovers millions in cash inside a run-down stash house.',
    rating: 7.1,
    bannerUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1200&auto=format&fit=crop',
    thumbnailUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=400&auto=format&fit=crop',
    videoUrl: SAMPLE_VIDEO_1,
    year: 2026,
    category: 'movie',
    watchedProgress: 0.65,
    lastWatched: new Date().toISOString(),
    techData: {
      codec: 'AV1',
      hdrType: 'Dolby Vision',
      bitrate: '45.2 Mbps',
      resolution: '3840 x 2160',
      decoding: 'Hardware',
      audioFormat: 'Dolby Atmos',
      audioChannels: '7.1.4',
      audioCodec: 'TrueHD'
    }
  },
  {
    id: 'm2',
    title: 'Extraction 2',
    releaseDate: '2023-06-16',
    genres: ['Action', 'Thriller'],
    description: 'Highly skilled commando Tyler Rake embarks on another dangerous mission.',
    rating: 7.0,
    bannerUrl: 'https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?q=80&w=1200&auto=format&fit=crop',
    thumbnailUrl: 'https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?q=80&w=400&auto=format&fit=crop',
    videoUrl: SAMPLE_VIDEO_4,
    year: 2023,
    category: 'movie',
    watchedProgress: 0.2,
    lastWatched: new Date(Date.now() - 86400000).toISOString(), // Yesterday
    techData: {
      codec: 'HEVC',
      hdrType: 'HDR10',
      bitrate: '32.8 Mbps',
      resolution: '1920 x 1080',
      decoding: 'Hardware',
      audioFormat: 'Dolby Digital',
      audioChannels: '5.1',
      audioCodec: 'AC3'
    }
  },
  {
    id: 'c1',
    title: 'Google Archive: Inception',
    releaseDate: '2010-07-16',
    genres: ['Sci-Fi', 'Action'],
    description: 'A thief who steals corporate secrets through the use of dream-sharing technology.',
    rating: 8.8,
    bannerUrl: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=1200&auto=format&fit=crop',
    thumbnailUrl: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=400&auto=format&fit=crop',
    year: 2010,
    category: 'cloud',
    cloudSource: 'google',
    techData: {
      codec: 'H.264',
      hdrType: 'SDR',
      bitrate: '12.5 Mbps',
      resolution: '1920 x 1080',
      decoding: 'Hardware',
      audioFormat: 'DTS-HD MA',
      audioChannels: '5.1',
      audioCodec: 'DTS'
    }
  },
  {
    id: 'c2',
    title: 'OneDrive Store: Dune',
    releaseDate: '2021-10-22',
    genres: ['Adventure', 'Sci-Fi'],
    description: 'Feature adaptation of Frank Herbert\'s science fiction novel.',
    rating: 8.0,
    bannerUrl: 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?q=80&w=1200&auto=format&fit=crop',
    thumbnailUrl: 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?q=80&w=400&auto=format&fit=crop',
    year: 2021,
    category: 'cloud',
    cloudSource: 'onedrive',
    techData: {
      codec: 'HEVC',
      hdrType: 'Dolby Vision',
      bitrate: '52.1 Mbps',
      resolution: '3840 x 2160',
      decoding: 'Hardware',
      audioFormat: 'Dolby Atmos',
      audioChannels: '7.1.4',
      audioCodec: 'EAC3'
    }
  }
];

export const TRENDING_MOVIES: Movie[] = MOVIES.filter(m => m.rating > 8.0);
