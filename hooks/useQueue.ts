import { useEffect, useState } from 'react';
import TrackPlayer, {
  Event,
  Track,
  useTrackPlayerEvents,
} from 'react-native-track-player';

export const useQueue = () => {
  const [queue, setQueue] = useState<Track[]>([]);
  const [activeTrackIndex, setActiveTrackIndex] = useState<
    number | undefined
  >();

  const updateQueue = async () => {
    const [currentQueue, index] = await Promise.all([
      TrackPlayer.getQueue(),
      TrackPlayer.getActiveTrackIndex(),
    ]);
    setQueue(currentQueue);
    setActiveTrackIndex(index);
  };

  // Escuchamos cuando la canción cambia para refrescar el índice activo
  useTrackPlayerEvents([Event.PlaybackActiveTrackChanged], () => {
    updateQueue();
  });

  useEffect(() => {
    updateQueue();
  }, []);

  return { queue, activeTrackIndex };
};
