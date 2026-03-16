// index.js
import { registerRootComponent } from 'expo';
import { ExpoRoot } from 'expo-router';
import TrackPlayer from 'react-native-track-player';

// 1. Definimos la propiedad en el objeto global para que TS no se queje

declare global {
  var trackPlayerRegistered: boolean | undefined;
}

// index.js
if (!global.trackPlayerRegistered) {
  // Buscamos la constante específica que exportaste
  TrackPlayer.registerPlaybackService(
    () => require('./service').playBackService,
  );
  global.trackPlayerRegistered = true;
}

export function App() {
  // @ts-ignore - require.context es específico de Metro/Expo y a veces TS no lo reconoce
  const ctx = require.context('./app');
  return <ExpoRoot context={ctx} />;
}

registerRootComponent(App);
