import { Asset } from '@/infrastructure/interfaces/assets.interface';
import * as MediaLibrary from 'expo-media-library';
import { useState } from 'react';
import { cacheSongs, getCachedSongs } from '../services/storage';

export const useMusic = () => {
  const [songs, setSongs] = useState<Asset[]>(getCachedSongs());
  const [isLoading, setIsLoading] = useState(false);
  // Eliminamos hasNextPage y endCursor porque vamos a traer todo para el buscador

  const getFiles = async (isFirstLoad = false) => {
    if (isLoading) return;

    setIsLoading(true);

    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status === 'granted') {
      // 1. Traemos un lote grande inicial (ej. 500) para el buscador
      // La mayoría de los usuarios no tienen más de 500-1000 canciones
      const media = await MediaLibrary.getAssetsAsync({
        mediaType: 'audio',
        sortBy: [MediaLibrary.SortBy.modificationTime],
        first: 1000,
      });

      // 2. Actualizamos el estado y la caché con TODO lo encontrado
      setSongs(media.assets);

      // Guardamos todo en caché. MMKV maneja strings grandes sin problemas
      // siempre y cuando no hablemos de megabytes de texto.
      cacheSongs(media.assets);
    }

    setIsLoading(false);
  };

  return {
    songs,
    isLoading,
    getFiles,
  };
};
