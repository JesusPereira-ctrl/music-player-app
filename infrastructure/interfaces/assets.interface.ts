import * as MediaLibrary from 'expo-media-library';

export interface Asset {
  id: string;
  filename: string;
  uri: string;
  mediaType: MediaLibrary.MediaTypeValue;
  mediaSubtypes?: MediaLibrary.MediaSubtype[];
  width: number;
  height: number;
  creationTime: number;
  modificationTime: number;
  duration: number;
  albumId?: string;
}
