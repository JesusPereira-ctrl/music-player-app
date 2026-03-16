import { Asset } from '@/infrastructure/interfaces/assets.interface';
import { createMMKV } from 'react-native-mmkv';

export const storage = createMMKV();

const SONGS_CACHE_KEY = 'user-songs-cache';

export const cacheSongs = (songs: Asset[]) => {
  storage.set(SONGS_CACHE_KEY, JSON.stringify(songs));
};

export const getCachedSongs = (): Asset[] => {
  try {
    const cached = storage.getString(SONGS_CACHE_KEY);
    return cached ? JSON.parse(cached) : [];
  } catch (e) {
    return []; // Si falla, devolvemos array vacío para no romper el hook
  }
};

// En tu archivo de storage
const METADATA_PREFIX = 'meta-';

export const saveMetadataToCache = (
  id: string,
  metadata: { artist: string; artwork: string },
) => {
  storage.set(`${METADATA_PREFIX}${id}`, JSON.stringify(metadata));
};

export const getMetadataFromCache = (id: string) => {
  const cached = storage.getString(`${METADATA_PREFIX}${id}`);
  return cached ? JSON.parse(cached) : null;
};
