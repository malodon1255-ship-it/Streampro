
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HomeScreenRow } from '../types';

const LAYOUT_CACHE_KEY = 'cinestream_layout_config_v1';

const DEFAULT_LAYOUT: HomeScreenRow[] = [
  { id: 'recentlyPlayed', title: 'Recently Played', enabled: true },
  { id: 'newReleases', title: 'New Releases', enabled: true },
  { id: 'cloudStreams', title: 'Cloud Streams', enabled: true },
  { id: 'mustWatch', title: 'Must-Watch TV', enabled: true },
];

export class LayoutService {

  static async getLayout(): Promise<HomeScreenRow[]> {
    try {
      const storedLayout = await AsyncStorage.getItem(LAYOUT_CACHE_KEY);
      if (storedLayout) {
        const parsed = JSON.parse(storedLayout) as HomeScreenRow[];
        const allIds = new Set(parsed.map(p => p.id));
        const missing = DEFAULT_LAYOUT.filter(d => !allIds.has(d.id));
        if (missing.length > 0) {
            const updatedLayout = [...parsed, ...missing];
            await this.saveLayout(updatedLayout);
            return updatedLayout;
        }
        return parsed;
      }
      return DEFAULT_LAYOUT;
    } catch (error) {
      console.error("Failed to parse layout from AsyncStorage", error);
      return DEFAULT_LAYOUT;
    }
  }

  static async saveLayout(layout: HomeScreenRow[]): Promise<void> {
    try {
      await AsyncStorage.setItem(LAYOUT_CACHE_KEY, JSON.stringify(layout));
    } catch (error) {
      console.error("Failed to save layout to AsyncStorage", error);
    }
  }

}
