import { getFullMetadata } from '@/utils/extractMetaData';
import { useEffect, useState } from 'react';
import { storage } from '../services/storage'; // Asegúrate de importar tu instancia de MMKV

// Prefijo para no colisionar con la lista de canciones en el storage
const META_KEY_PREFIX = 'meta_v1_';

export interface SongMetadata {
  artist: string;
  title: string;
  artwork: string | null;
}

export const useMetadata = (song: any) => {
  // Usamos any para evitar líos de tipos entre Asset y Track
  const [data, setData] = useState<SongMetadata>({
    artist: 'Cargando...',
    title: 'Cargando...',
    artwork: null,
  });

  useEffect(() => {
    // 1. Si no hay objeto song, abortamos
    if (!song) return;

    let isMounted = true;
    const cacheKey = `${META_KEY_PREFIX}${song.id}`;

    // 2. Intentamos sacar un título inicial SEGURO
    // Primero del objeto (si ya viene procesado), luego del filename, y si no, "Cargando"
    const initialTitle = song.title
      ? song.title
      : song?.filename
        ? song.filename.replace(/\.[^/.]+$/, '')
        : 'Música';

    setData((prev) => ({
      ...prev,
      title: initialTitle,
      artist: song.artist || 'Cargando...',
    }));

    const loadMetadata = async () => {
      // 3. Si no hay URI, no podemos extraer nada nuevo
      if (!song?.url && !song?.uri) return;

      try {
        const cachedData = storage.getString(cacheKey);

        if (cachedData) {
          const parsed = JSON.parse(cachedData) as SongMetadata;
          if (isMounted) setData(parsed);
          return;
        }

        // Usamos url o uri indistintamente
        const finalUri = song.url || song.uri;
        const result = await getFullMetadata(finalUri);

        const newMetadata: SongMetadata = {
          artist: result.artist || 'Artista Desconocido',
          title: result.title || initialTitle,
          artwork: result.artwork || null,
        };

        storage.set(cacheKey, JSON.stringify(newMetadata));
        if (isMounted) setData(newMetadata);
      } catch (error) {
        console.error(`Error en metadata:`, error);
      }
    };

    loadMetadata();
    return () => {
      isMounted = false;
    };
  }, [song?.id]); // Solo dependemos del ID para disparar el cambio

  return data;
};
