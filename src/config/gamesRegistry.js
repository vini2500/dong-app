import AudioLab from '../modules/AudioLab.jsx'
import BlockBuilder from '../modules/BlockBuilder.jsx'
import ContextTrap from '../modules/ContextTrap.jsx'
import QAPingPong from '../modules/QAPingPong.jsx'

// Juegos activos, en el orden en que aparecen en la pestaña Juegos.
// Añadir o quitar una línea activa o desactiva un juego.
export const ACTIVE_GAMES = Object.freeze([
  { id: 'audio-lab', label: 'Escucha', Component: AudioLab },
  { id: 'block-builder', label: 'Armar frase', Component: BlockBuilder },
  { id: 'context-trap', label: 'Trampa de contexto', Component: ContextTrap },
  { id: 'qa-ping-pong', label: 'Pregunta y respuesta', Component: QAPingPong },
])
