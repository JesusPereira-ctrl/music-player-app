import { useMetadata } from '@/hooks/useMetadata';
import { useQueue } from '@/hooks/useQueue';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import TrackPlayer, {
  RepeatMode,
  Track,
  useActiveTrack,
  useIsPlaying,
  useProgress,
} from 'react-native-track-player';

export default function PlayerScreen() {
  const router = useRouter();
  const activeTrack = useActiveTrack();
  const { position, duration } = useProgress();
  const { playing } = useIsPlaying();
  const { queue } = useQueue();
  const metadata = useMetadata(activeTrack as any);

  const flatListRef = useRef<FlatList>(null);

  // --- ESTADOS ---
  const [visualQueue, setVisualQueue] = useState<Track[]>([]);
  const [showQueue, setShowQueue] = useState(false);
  const [repeatMode, setRepeatMode] = useState(RepeatMode.Off);
  const [isShuffle, setIsShuffle] = useState(false);
  const [displayLimit, setDisplayLimit] = useState(30);

  // Cargar modo inicial
  useEffect(() => {
    (async () => {
      const mode = await TrackPlayer.getRepeatMode();
      setRepeatMode(mode);
    })();
  }, []);

  // Sincronizar cola
  useEffect(() => {
    if (!isShuffle) {
      setVisualQueue(queue);
    }
  }, [queue, isShuffle]);

  // --- FUNCIÓN PARA ABRIR LA COLA SIN SALTOS DE CANCIÓN ---
  const openQueue = () => {
    setShowQueue(true);

    if (activeTrack) {
      const index = visualQueue.findIndex((t) => t.url === activeTrack.url);

      if (index !== -1) {
        // Asegurar que el límite de FlatList incluya el índice
        if (index >= displayLimit) {
          setDisplayLimit(index + 20);
        }

        // Delay para permitir que el Modal se monte
        setTimeout(() => {
          if (flatListRef.current) {
            flatListRef.current.scrollToIndex({
              index,
              animated: false, // Sin animación para evitar taps fantasmas en Android
              viewPosition: 0,
            });
          }
        }, 300);
      }
    }
  };

  // --- MANEJADORES DE REPRODUCCIÓN ---
  const handleToggleShuffle = async () => {
    try {
      const newShuffleState = !isShuffle;
      setIsShuffle(newShuffleState);

      const currentIndex = await TrackPlayer.getActiveTrackIndex();
      const currentTrack = queue[currentIndex!];

      if (newShuffleState) {
        const otherTracks = queue.filter((_, i) => i !== currentIndex);
        const shuffled = [...otherTracks].sort(() => Math.random() - 0.5);
        const newFullQueue = [currentTrack, ...shuffled];

        await TrackPlayer.reset();
        await TrackPlayer.add(newFullQueue);
        await TrackPlayer.play();
        setVisualQueue(newFullQueue);
      } else {
        await TrackPlayer.reset();
        await TrackPlayer.add(queue);
        const originalIndex = queue.findIndex(
          (t) => t.url === currentTrack.url,
        );
        if (originalIndex !== -1) await TrackPlayer.skip(originalIndex);
        await TrackPlayer.play();
        setVisualQueue(queue);
      }
    } catch (e) {
      console.error('Shuffle Error:', e);
    }
  };

  const handleNext = async () => {
    try {
      await TrackPlayer.skipToNext();
    } catch (e) {
      await TrackPlayer.skip(0);
    }
  };

  const handlePrevious = async () => {
    try {
      position > 3
        ? await TrackPlayer.seekTo(0)
        : await TrackPlayer.skipToPrevious();
    } catch (e) {
      console.error('Prev Error:', e);
    }
  };

  const toggleRepeat = async () => {
    const modes = [RepeatMode.Off, RepeatMode.Queue, RepeatMode.Track];
    const nextIndex = (modes.indexOf(repeatMode) + 1) % modes.length;
    await TrackPlayer.setRepeatMode(modes[nextIndex]);
    setRepeatMode(modes[nextIndex]);
  };

  // --- RENDERIZADO DE LA COLA ---
  const renderQueueItem = useCallback(
    ({ item, index }: { item: Track; index: number }) => {
      const isActive = activeTrack?.url === item.url;
      return (
        <TouchableOpacity
          style={[styles.queueItem, isActive && styles.activeItem]}
          onPress={async () => {
            // Si es la actual, solo cerramos el modal
            if (isActive) {
              setShowQueue(false);
              return;
            }
            await TrackPlayer.skip(index);
            setShowQueue(false);
          }}
        >
          <View style={styles.queueRow}>
            <View style={{ flex: 1 }}>
              <Text
                style={[styles.queueItemTitle, isActive && styles.activeText]}
                numberOfLines={1}
              >
                {item.title}
              </Text>
              <Text
                style={styles.queueItemArtist}
                numberOfLines={1}
              >
                {item.artist}
              </Text>
            </View>
            {isActive && (
              <Ionicons
                name='stats-chart'
                size={16}
                color='#1DB954'
              />
            )}
          </View>
        </TouchableOpacity>
      );
    },
    [activeTrack?.url],
  );

  if (!activeTrack) return null;

  return (
    <View style={styles.container}>
      <View style={styles.dragIndicator} />
      <Pressable
        onPress={() => router.back()}
        style={styles.closeButton}
      >
        <Ionicons
          name='chevron-down'
          size={30}
          color='rgba(255,255,255,0.6)'
        />
      </Pressable>

      <Image
        source={
          metadata.artwork
            ? { uri: metadata.artwork }
            : require('@/assets/images/default-cover.png')
        }
        style={styles.artwork}
      />

      <View style={styles.infoContainer}>
        <Text
          style={styles.title}
          numberOfLines={1}
        >
          {metadata.title}
        </Text>
        <Text
          style={styles.artist}
          numberOfLines={1}
        >
          {metadata.artist}
        </Text>
      </View>

      <View style={styles.progressContainer}>
        <Slider
          style={styles.slider}
          value={position}
          minimumValue={0}
          maximumValue={duration}
          thumbTintColor='#fff'
          minimumTrackTintColor='#1DB954'
          onSlidingComplete={TrackPlayer.seekTo}
        />
        <View style={styles.timeLabels}>
          <Text style={styles.time}>
            {Math.floor(position / 60)}:
            {Math.floor(position % 60)
              .toString()
              .padStart(2, '0')}
          </Text>
          <Text style={styles.time}>
            {Math.floor(duration / 60)}:
            {Math.floor(duration % 60)
              .toString()
              .padStart(2, '0')}
          </Text>
        </View>
      </View>

      <View style={styles.secondaryControls}>
        <Pressable onPress={handleToggleShuffle}>
          <Ionicons
            name='shuffle'
            size={24}
            color={isShuffle ? '#1DB954' : 'rgba(255,255,255,0.4)'}
          />
        </Pressable>
        <Pressable
          onPress={toggleRepeat}
          style={styles.repeatButton}
        >
          <Ionicons
            name='repeat'
            size={24}
            color={
              repeatMode !== RepeatMode.Off
                ? '#1DB954'
                : 'rgba(255,255,255,0.4)'
            }
          />
          {repeatMode === RepeatMode.Track && (
            <Text style={styles.repeatOneBadge}>1</Text>
          )}
        </Pressable>
      </View>

      <View style={styles.controls}>
        <Pressable onPress={handlePrevious}>
          <Ionicons
            name='play-back'
            size={40}
            color='white'
          />
        </Pressable>
        <Pressable
          onPress={() => (playing ? TrackPlayer.pause() : TrackPlayer.play())}
        >
          <Ionicons
            name={playing ? 'pause-circle' : 'play-circle'}
            size={90}
            color='white'
          />
        </Pressable>
        <Pressable onPress={handleNext}>
          <Ionicons
            name='play-forward'
            size={40}
            color='white'
          />
        </Pressable>
      </View>

      {/* BOTÓN CORREGIDO */}
      <Pressable
        onPress={openQueue}
        style={styles.queueButton}
      >
        <Ionicons
          name='list'
          size={24}
          color='#b3b3b3'
        />
        <Text style={styles.queueText}>Siguiente en la cola</Text>
      </Pressable>

      <Modal
        visible={showQueue}
        animationType='slide'
        transparent={true}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Cola de reproducción</Text>
              <Pressable onPress={() => setShowQueue(false)}>
                <Ionicons
                  name='close'
                  size={28}
                  color='white'
                />
              </Pressable>
            </View>

            <FlatList
              ref={flatListRef}
              data={visualQueue.slice(0, displayLimit)}
              keyExtractor={(item, index) => `${item.url}-${index}`}
              renderItem={renderQueueItem}
              onEndReached={() => setDisplayLimit((prev) => prev + 30)}
              onEndReachedThreshold={0.5}
              getItemLayout={(_, index) => ({
                length: 64,
                offset: 64 * index,
                index,
              })}
              onScrollToIndexFailed={(info) => {
                flatListRef.current?.scrollToOffset({
                  offset: info.averageItemLength * info.index,
                  animated: false,
                });
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    alignItems: 'center',
    padding: 25,
  },
  dragIndicator: {
    width: 40,
    height: 5,
    backgroundColor: '#333',
    borderRadius: 3,
    marginBottom: 20,
  },
  closeButton: { alignSelf: 'flex-start', marginBottom: 20 },
  artwork: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 15,
    marginVertical: 20,
    backgroundColor: '#222',
  },
  infoContainer: { width: '100%', marginBottom: 20 },
  title: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  artist: { color: '#b3b3b3', fontSize: 18, marginTop: 5 },
  progressContainer: { width: '100%', marginBottom: 10 },
  slider: { width: '100%', height: 40 },
  timeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 5,
  },
  time: { color: '#888', fontSize: 12 },
  secondaryControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 15,
    marginVertical: 15,
    alignItems: 'center',
  },
  repeatButton: { alignItems: 'center', justifyContent: 'center' },
  repeatOneBadge: {
    color: '#1DB954',
    fontSize: 10,
    fontWeight: 'bold',
    position: 'absolute',
    top: 6,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    justifyContent: 'space-around',
  },
  queueButton: { flexDirection: 'row', alignItems: 'center', marginTop: 15 },
  queueText: { color: '#b3b3b3', marginLeft: 8, fontSize: 14 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1e1e1e',
    height: '70%',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  queueItem: {
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#333',
    height: 64,
  },
  queueRow: { flexDirection: 'row', alignItems: 'center' },
  activeItem: {
    backgroundColor: 'rgba(29, 185, 84, 0.1)',
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  queueItemTitle: { color: 'white', fontSize: 16 },
  activeText: { color: '#1DB954', fontWeight: 'bold' },
  queueItemArtist: { color: '#b3b3b3', fontSize: 14 },
});
