
import { GoogleGenAI, Type } from "@google/genai";
import { Movie } from "../types";
import AsyncStorage from '@react-native-async-storage/async-storage';

const TMDB_API_BASE = "https://api.themoviedb.org/3";
const TMDB_API_KEY = "3fd2be6f0c70475a646582575b77bb3d";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MEMORY_CACHE: Record<string, Movie> = {};
const REQUEST_CACHE: Record<string, any> = {};

export class MetadataService {
  private static CACHE_KEY = "cinestream_metadata_cache_v5";

  static async discoverCloudFiles(provider: string): Promise<string[]> {
    const cacheKey = `discover_${provider}`;
    if (REQUEST_CACHE[cacheKey]) return REQUEST_CACHE[cacheKey];

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate a list of 15 movie filenames for a ${provider} library. Format: "Title.Year.1080p.mkv".`,
        config: {
          responseMimeType: "application/json",
          responseSchema: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      });
      const data = JSON.parse(response.text || "[]");
      REQUEST_CACHE[cacheKey] = data;
      return data;
    } catch (e) {
      return ["Interstellar.2014.1080p.mkv", "Inception.2010.1080p.mkv"];
    }
  }

  static async cleanFilename(filename: string): Promise<{ title: string; year?: number }> {
    const cacheKey = `clean_${filename}`;
    if (REQUEST_CACHE[cacheKey]) return REQUEST_CACHE[cacheKey];

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Clean: "${filename}". Return JSON: {"title": "", "year": 0}.`,
        config: { responseMimeType: "application/json" }
      });
      const data = JSON.parse(response.text || "{}");
      REQUEST_CACHE[cacheKey] = data;
      return data;
    } catch {
      return { title: filename.split('.')[0] };
    }
  }

  static async fetchFromTMDB(query: string, year?: number): Promise<Partial<Movie> | null> {
    const cacheKey = `tmdb_${query}_${year || ''}`;
    if (REQUEST_CACHE[cacheKey]) return REQUEST_CACHE[cacheKey];

    try {
      const searchUrl = `${TMDB_API_BASE}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}${year ? `&year=${year}` : ""}`;
      const searchRes = await fetch(searchUrl);
      const searchData = await searchRes.json();
      if (!searchData.results?.length) return null;

      const d = searchData.results[0];
      const data = {
        tmdbId: d.id,
        title: d.title,
        description: d.overview,
        rating: Math.round(d.vote_average * 10) / 10,
        year: new Date(d.release_date).getFullYear(),
        bannerUrl: d.backdrop_path ? `https://image.tmdb.org/t/p/original${d.backdrop_path}` : undefined,
        thumbnailUrl: d.poster_path ? `https://image.tmdb.org/t/p/w780${d.poster_path}` : undefined,
        releaseDate: d.release_date
      };
      REQUEST_CACHE[cacheKey] = data;
      return data;
    } catch { return null; }
  }

  static async fetchRelatedMovies(tmdbId: number): Promise<Movie[]> {
    const cacheKey = `related_${tmdbId}`;
    if (REQUEST_CACHE[cacheKey]) return REQUEST_CACHE[cacheKey];
    try {
      const url = `${TMDB_API_BASE}/movie/${tmdbId}/recommendations?api_key=${TMDB_API_KEY}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!data.results) return [];
      const mapped = data.results.slice(0, 10).map((d: any) => ({
        id: `tmdb-${d.id}`, tmdbId: d.id, title: d.title, description: d.overview,
        rating: Math.round(d.vote_average * 10) / 10,
        year: new Date(d.release_date).getFullYear(),
        bannerUrl: d.backdrop_path ? `https://image.tmdb.org/t/p/original${d.backdrop_path}` : "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=1200",
        thumbnailUrl: d.poster_path ? `https://image.tmdb.org/t/p/w780${d.poster_path}` : "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=400",
        releaseDate: d.release_date, genres: [], category: 'movie'
      }));
      REQUEST_CACHE[cacheKey] = mapped;
      return mapped;
    } catch { return []; }
  }
  
  static async analyzeVideoContent(movieTitle: string): Promise<{ intro?: { start: number, end: number }, credits?: { start: number } }> {
    const cacheKey = `analysis_${movieTitle.replace(/\s/g, '_')}`;
    if (REQUEST_CACHE[cacheKey]) return REQUEST_CACHE[cacheKey];
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `For a media title like "${movieTitle}", generate plausible timestamps in seconds for an intro sequence and the end credits. Intro should be between 20-180s. Credits start time should be realistic for a ~2 hour movie. Return JSON: { "intro": { "start": number, "end": number }, "credits": { "start": number } }. If it's a TV show, intro is shorter.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: { type: Type.OBJECT, properties: { intro: { type: Type.OBJECT, properties: { start: { type: Type.NUMBER }, end: { type: Type.NUMBER }, }, }, credits: { type: Type.OBJECT, properties: { start: { type: Type.NUMBER }, }, }, }, },
        },
      });
      const data = JSON.parse(response.text || '{}');
      REQUEST_CACHE[cacheKey] = data;
      return data;
    } catch (e) {
      console.error("Video analysis failed:", e);
      return { intro: { start: 15, end: 95 }, credits: { start: 7100 } };
    }
  }

  static async scanFile(filename: string, source: 'google' | 'onedrive' | 'local' = 'local'): Promise<Movie> {
    if (MEMORY_CACHE[filename]) return MEMORY_CACHE[filename];
    const cache = await this.getStorageCache();
    if (cache[filename]) {
      MEMORY_CACHE[filename] = cache[filename];
      return cache[filename];
    }
    const { title, year } = await this.cleanFilename(filename);
    const meta = await this.fetchFromTMDB(title, year);
    const movie: Movie = {
      id: `m-${Math.random().toString(36).substr(2, 9)}`, tmdbId: meta?.tmdbId,
      title: meta?.title || title, year: meta?.year || year || 2024,
      description: meta?.description || "Syncing metadata...", rating: meta?.rating || 0,
      genres: ["Cloud"], bannerUrl: meta?.bannerUrl || "", thumbnailUrl: meta?.thumbnailUrl || "",
      releaseDate: meta?.releaseDate || "2024-01-01", category: 'cloud',
      cloudSource: source === 'local' ? undefined : source
    };
    MEMORY_CACHE[filename] = movie;
    await this.saveToStorage(filename, movie);
    return movie;
  }

  private static async getStorageCache(): Promise<Record<string, Movie>> {
    try {
      const data = await AsyncStorage.getItem(this.CACHE_KEY);
      return data ? JSON.parse(data) : {};
    } catch { return {}; }
  }

  private static async saveToStorage(filename: string, movie: Movie) {
    const cache = await this.getStorageCache();
    cache[filename] = movie;
    await AsyncStorage.setItem(this.CACHE_KEY, JSON.stringify(cache));
  }
}
