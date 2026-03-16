import { Buffer } from 'buffer';
// IMPORTANTE: Para SDK 54 usamos /legacy para funciones como readAsStringAsync
import * as FileSystem from 'expo-file-system/legacy';
import jsmediatags from 'jsmediatags/dist/jsmediatags.min.js';

export interface TrackMetadata {
  title: string | null;
  artist: string | null;
  artwork: string | null;
}

export const getFullMetadata = async (
  fileUri: string,
): Promise<TrackMetadata> => {
  try {
    const formattedUri = fileUri.startsWith('file://')
      ? fileUri
      : `file://${fileUri}`;

    // 1. Lectura inicial (usando el API Legacy requerido por Expo 54 para este método)
    const base64 = await FileSystem.readAsStringAsync(formattedUri, {
      encoding: 'base64',
      length: 153600,
      position: 0,
    });

    const buffer = Buffer.from(base64, 'base64');
    const byteArray = Array.from(buffer);

    // 2. Procesamos con jsmediatags
    return new Promise((resolve) => {
      new jsmediatags.Reader(byteArray)
        .setTagsToRead(['title', 'artist', 'picture'])
        .read({
          onSuccess: async (tag: any) => {
            const { title, artist, picture } = tag.tags;
            let artwork: string | null = null;

            if (picture) {
              try {
                const { data } = picture;
                const base64String = Buffer.from(data).toString('base64');

                // Usamos el directorio de caché (FileSystem.cacheDirectory sigue disponible en legacy)
                const filename = `cover_${Date.now()}.jpg`;
                const tempUri = `${FileSystem.cacheDirectory}${filename}`;

                // ESCRIBIMOS EL ARCHIVO usando el método legacy
                await FileSystem.writeAsStringAsync(tempUri, base64String, {
                  encoding: 'base64',
                });

                artwork = tempUri;
              } catch (writeError) {
                console.log(
                  '⚠️ Error al guardar imagen temporal, usando Base64',
                );
                const { data, format } = picture;
                const b64 = Buffer.from(data).toString('base64');
                artwork = `data:${format};base64,${b64}`;
              }
            }

            resolve({
              title: title || null,
              artist: artist || null,
              artwork: artwork,
            });
          },
          onError: (error: any) => {
            console.log('❌ Error en Reader:', error?.info || error);
            resolve({ title: null, artist: null, artwork: null });
          },
        });
    });
  } catch (e) {
    console.log('❌ Error crítico en getFullMetadata:', e);
    return { title: null, artist: null, artwork: null };
  }
};
