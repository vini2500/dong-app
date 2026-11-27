import { shuffle } from './shuffle.js'

const DISTRACTOR_COUNT = 2

/**
 * Arma las opciones de una pregunta de sentido: la respuesta correcta y dos
 * frases de otras tarjetas, en orden aleatorio. `language` es la clave de la tarjeta
 * ('spanish' o 'english').
 */
export function buildMeaningOptions(card, pool, language) {
  const distractors = shuffle(
    pool.filter((item) => item.id !== card.id && item[language] !== card[language]),
  ).slice(0, DISTRACTOR_COUNT)

  return shuffle([
    { text: card[language], isCorrect: true },
    ...distractors.map((item) => ({ text: item[language], isCorrect: false })),
  ])
}
