import { useMetadata } from '@/hooks/useMetadata';
import { Asset } from '@/infrastructure/interfaces/assets.interface';
import { router } from 'expo-router';
import React, { memo } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface MusicItemProps {
  song: Asset;
  onSongPress: (song: Asset) => void; // Volvemos a simplificar aquí
}

const MusicItemComponent = ({ song, onSongPress }: MusicItemProps) => {
  // Ahora el hook nos da title, artist y artwork ya cacheados
  const { artwork, artist, title } = useMetadata(song);

  const handlePress = () => {
    onSongPress(song);
    router.push(`/player/${song.id}`);
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={styles.card}>
        <View style={styles.imageContainer}>
          <Image
            source={
              artwork
                ? { uri: artwork }
                : require('@/assets/images/default-cover.png')
            }
            style={styles.image}
            resizeMode='cover'
            fadeDuration={0} // Mantenlo en 0 para que la caché se sienta instantánea
          />
        </View>

        <View style={styles.info}>
          <Text
            style={styles.title}
            numberOfLines={1}
          >
            {/* Priorizamos el título de la metadata sobre el nombre del archivo */}
            {title}
          </Text>
          <Text
            style={styles.subtitle}
            numberOfLines={1}
          >
            {artist}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export const MusicItem = memo(MusicItemComponent, (prevProps, nextProps) => {
  return prevProps.song.id === nextProps.song.id;
});

MusicItem.displayName = 'MusicItem';

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    padding: 10,
    alignItems: 'center',
    backgroundColor: '#121212',
    marginVertical: 4,
    marginHorizontal: 12,
    borderRadius: 8,
    height: 72,
  },
  imageContainer: {
    width: 52,
    height: 52,
    borderRadius: 4,
    backgroundColor: '#282828',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  info: {
    marginLeft: 15,
    flex: 1,
    justifyContent: 'center',
  },
  title: { color: '#fff', fontSize: 14, fontWeight: '500' },
  subtitle: { color: '#b3b3b3', fontSize: 12, marginTop: 4 },
});
