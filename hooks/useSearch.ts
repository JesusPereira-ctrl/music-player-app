import { Asset } from '@/infrastructure/interfaces/assets.interface';
import { useMemo, useState } from 'react';

export const useSearch = (songs: Asset[]) => {
  const [query, setQuery] = useState('');

  const filteredSongs = useMemo(() => {
    if (!query) return songs;

    const lowerQuery = query.toLowerCase();
    return songs.filter(
      (song) => song.filename.toLowerCase().includes(lowerQuery),
      // Si tienes el artista en el objeto song, puedes añadirlo aquí:
      // || song.artist?.toLowerCase().includes(lowerQuery)
    );
  }, [query, songs]);

  return { query, setQuery, filteredSongs };
};
