import { Asset } from '@/infrastructure/interfaces/assets.interface';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TrackPlayer, {
  useActiveTrack,
  useIsPlaying,
} from 'react-native-track-player';

interface Props {
  song: Asset;
}

export const MiniPlayer = () => {
  const track = useActiveTrack();
  const { playing } = useIsPlaying();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  if (!track) return null;

  const handleOpenPlayer = () => {
    // Usamos encodeURIComponent por si el título o URL tiene espacios o caracteres raros
    const trackId = encodeURIComponent(track.title || 'current');

    router.push(`/player/${trackId}`);
  };

  return (
    <Pressable
      style={[styles.container, { bottom: insets.bottom + 10 }]}
      onPress={handleOpenPlayer} // Usamos la nueva función
    >
      <Image
        source={
          track.artwork
            ? { uri: track.artwork }
            : require('@/assets/images/default-cover.png')
        }
        style={styles.artwork}
      />

      <View style={styles.info}>
        <Text
          style={styles.title}
          numberOfLines={1}
        >
          {track.title || 'Cargando...'}
        </Text>
        <Text
          style={styles.artist}
          numberOfLines={1}
        >
          {track.artist || 'Artista desconocido'}
        </Text>
      </View>

      <View style={styles.controls}>
        <Pressable
          onPress={() => (playing ? TrackPlayer.pause() : TrackPlayer.play())}
        >
          <Ionicons
            name={playing ? 'pause' : 'play'}
            size={30}
            color='white'
          />
        </Pressable>
        <Pressable
          onPress={() => TrackPlayer.skipToNext()}
          style={{ marginLeft: 15 }}
        >
          <Ionicons
            name='play-forward'
            size={30}
            color='white'
          />
        </Pressable>
      </View>
    </Pressable>
  );
};
const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 10, // Un poco despegado del borde
    left: 10,
    right: 10,
    height: 65,
    backgroundColor: '#222',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderRadius: 12,
    elevation: 10, // Sombra en Android
    borderWidth: 0.5,
    borderColor: '#333',
  },
  artwork: {
    width: 45,
    height: 45,
    borderRadius: 6,
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  title: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  artist: {
    color: '#aaa',
    fontSize: 12,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 5,
  },
});
