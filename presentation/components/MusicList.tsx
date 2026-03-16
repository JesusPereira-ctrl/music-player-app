import { Asset } from '@/infrastructure/interfaces/assets.interface';
import React, { useCallback, useMemo } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';
import { MusicItem } from '../shared/MusicItem';

interface Props {
  musics: Asset[];
  onSongPress: (song: Asset, currentList: Asset[]) => void; // Actualizado
  loading: boolean;
  loadMore: () => void;
}

// Altura constante de la fila para evitar cálculos en el Bridge

// ... (imports se mantienen igual)

export const MusicList = ({
  musics,
  onSongPress,
  loading,
  loadMore,
}: Props) => {
  const renderItem = useCallback(
    ({ item }: { item: Asset }) => (
      <MusicItem
        // Aquí capturamos la lista actual (musics) para enviarla al padre
        onSongPress={(selectedSong) => onSongPress(selectedSong, musics)}
        song={item}
      />
    ),
    [onSongPress, musics], // Se añade musics aquí para que la cola sea la correcta al filtrar
  );

  const keyExtractor = useCallback((item: Asset) => item.id.toString(), []);

  const getItemLayout = useCallback(
    (_: any, index: number) => ({
      length: 72,
      offset: 72 * index,
      index,
    }),
    [],
  );

  const ListFooterComponent = useMemo(
    () => (
      <View style={styles.footerContainer}>
        {loading && (
          <ActivityIndicator
            size='large'
            color='#1DB954'
          />
        )}
      </View>
    ),
    [loading],
  );

  return (
    <FlatList
      data={musics}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      getItemLayout={getItemLayout}
      ListFooterComponent={ListFooterComponent}
      initialNumToRender={10}
      maxToRenderPerBatch={10}
      windowSize={5}
      removeClippedSubviews={true}
      onEndReached={loadMore}
      onEndReachedThreshold={0.5}
      scrollEventThrottle={16}
      style={styles.list}
    />
  );
};

const styles = StyleSheet.create({
  list: {
    flex: 1,
    backgroundColor: '#000',
  },
  footerContainer: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
