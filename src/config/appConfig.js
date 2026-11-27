// Configuración central de la app. Cambiar un valor aquí no requiere tocar componentes.

// Capas visibles al abrir la app. Pinyin y ES activos; 繁體 y EN ocultos hasta que el usuario los encienda.
export const DEFAULT_LAYERS = Object.freeze({
  pinyin: true,
  traditional: false,
  spanish: true,
  english: false,
})

export const LAYER_OPTIONS = Object.freeze([
  { key: 'pinyin', label: 'Pinyin' },
  { key: 'traditional', label: '繁體' },
  { key: 'spanish', label: 'ES' },
  { key: 'english', label: 'EN' },
])

// Velocidades de audio (Web Speech API). 0.7 es el modo lento para escucha por bloques.
export const AUDIO_RATES = Object.freeze({
  normal: 1.0,
  slow: 0.7,
})

// Color de fondo de cada vista (estilo "Pop Limpio").
export const VIEW_COLORS = Object.freeze({
  missions: '#FFD27D',
  games: '#C6F68D',
  errors: '#FFA6C9',
  vocab: '#9EC5FF',
  map: '#D8C7FF',
})

export const NAV_ITEMS = Object.freeze([
  { id: 'missions', label: 'Hoy' },
  { id: 'games', label: 'Juegos' },
  { id: 'vocab', label: 'Vocab' },
  { id: 'errors', label: 'Errores' },
  { id: 'map', label: 'Mapa' },
])
