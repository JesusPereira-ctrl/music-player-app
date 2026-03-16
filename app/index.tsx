import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { LogBox } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TrackPlayer, {
  AppKilledPlaybackBehavior,
  Capability,
  useActiveTrack,
} from 'react-native-track-player';

// Hooks y Componentes
import { useMusic } from '@/hooks/useMusic';
import { useSearch } from '@/hooks/useSearch';
import { Asset } from '@/infrastructure/interfaces/assets.interface';
import { MiniPlayer } from '@/presentation/components/MiniPlayer';
import { MusicList } from '@/presentation/components/MusicList';
import { SearchBar } from '@/presentation/components/SearchBar';
import { shuffleArray } from '@/utils/shuffle';
import { storage } from '../services/storage';

LogBox.ignoreLogs(['Unable to activate keep awake']);

export default function MusicPlayer() {
  const { songs, getFiles, isLoading } = useMusic();
  const { fromNotification } = useLocalSearchParams();
  const { query, setQuery, filteredSongs } = useSearch(songs);
  const router = useRouter();
  const track = useActiveTrack();
  const hasRedirected = useRef(false);

  // Estado para saber si el usuario quiere shuffle desde que inicia una canción
  const [isShuffleActive, setIsShuffleActive] = useState(false);

  useEffect(() => {
    const initializePlayer = async () => {
      try {
        await TrackPlayer.setupPlayer();
        await TrackPlayer.updateOptions({
          // Android: El ícono que aparecerá en la barra de estado
          // Asegúrate de que el nombre coincida con un recurso en tu carpeta android/app/src/main/res/drawable

          // Capacidades de la notificación
          capabilities: [
            Capability.Play,
            Capability.Pause,
            Capability.SkipToNext,
            Capability.SkipToPrevious,
            Capability.Stop,
            Capability.SeekTo,
          ],

          // Configuración de Android
          android: {
            appKilledPlaybackBehavior:
              AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
          },
          notificationCapabilities: [
            Capability.Play,
            Capability.Pause,
            Capability.SkipToNext,
            Capability.SkipToPrevious,
            Capability.SeekTo,
          ],
        });
      } catch (error) {
        /* Ya inicializado */
      }
    };
    initializePlayer();
    getFiles(true);
  }, []);

  useEffect(() => {
    if (fromNotification === 'true' && track && !hasRedirected.current) {
      hasRedirected.current = true;
      const timer = setTimeout(() => {
        router.push(`/player/${encodeURIComponent(track.id || 'current')}`);
        router.setParams({ fromNotification: undefined });
      }, 250);
      return () => clearTimeout(timer);
    }
    if (!fromNotification) hasRedirected.current = false;
  }, [fromNotification, track]);

  // MANEJADOR DE REPRODUCCIÓN CON COLA DINÁMICA
  const handlePlaySong = async (
    selectedSong: Asset,
    currentList: Asset[],
    shuffle: boolean = false,
  ) => {
    try {
      await TrackPlayer.reset();

      let listToLoad = [...currentList];

      // Si shuffle está activo, mezclamos todo menos la elegida
      if (shuffle) {
        const otherSongs = currentList.filter((s) => s.id !== selectedSong.id);
        listToLoad = [selectedSong, ...shuffleArray(otherSongs)];
      }

      // Mapeamos cargando la metadata desde MMKV para que el Player y la Notificación tengan info real
      const tracks = listToLoad.map((song) => {
        const cachedData = storage.getString(`meta_v1_${song.id}`);
        const meta = cachedData ? JSON.parse(cachedData) : null;

        return {
          id: song.id,
          url: song.uri,
          title: meta?.title || song.filename.replace(/\.[^/.]+$/, ''),
          artist: meta?.artist || 'Artista Desconocido',
          artwork: meta?.artwork || undefined,
        };
      });

      await TrackPlayer.add(tracks);

      // Si es shuffle, empezamos en 0 (la seleccionada). Si no, buscamos su posición.
      const index = shuffle
        ? 0
        : listToLoad.findIndex((s) => s.id === selectedSong.id);

      await TrackPlayer.skip(index);
      await TrackPlayer.play();
    } catch (error) {
      console.error('Error al iniciar reproducción:', error);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }}>
      <SearchBar
        value={query}
        onChange={setQuery}
      />

      <MusicList
        musics={filteredSongs}
        // Al tocar, podrías pasarle 'isShuffleActive' si quieres un botón global de shuffle
        onSongPress={(song) =>
          handlePlaySong(song, filteredSongs, isShuffleActive)
        }
        loadMore={() => getFiles(false)}
        loading={isLoading && songs.length === 0}
      />

      {/* MiniPlayer que se muestra si hay una pista activa */}
      <MiniPlayer />
    </SafeAreaView>
  );
}
