export const SRS_STORAGE_KEY = 'dong.srs.v1'

const DEFAULT_QUICK_ROUND_SIZE = 5
const MASTERY_MIN_CORRECT = 3
const MASTERY_MIN_ACCURACY = 0.8
const EMPTY_STATS = Object.freeze({
  attempts: 0,
  correct: 0,
  wrong: 0,
  lastResult: null,
  lastReviewedAt: null,
})

export function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function readStore() {
  try {
    const raw = localStorage.getItem(SRS_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    return isPlainObject(parsed) ? parsed : {}
  } catch {
    // Sin localStorage o con datos dañados el progreso empieza vacío en esta sesión.
    return {}
  }
}

export function writeStore(store) {
  try {
    localStorage.setItem(SRS_STORAGE_KEY, JSON.stringify(store))
  } catch {
    // Sin localStorage el progreso solo vive mientras la pestaña esté abierta.
  }
}

function accuracyOf(stats) {
  return stats.attempts === 0 ? 0 : stats.correct / stats.attempts
}

function isEnemy(stats) {
  return stats.wrong > 0 && stats.lastResult !== 'correct'
}

function isMastered(stats) {
  return (
    stats.correct >= MASTERY_MIN_CORRECT &&
    accuracyOf(stats) >= MASTERY_MIN_ACCURACY &&
    stats.lastResult === 'correct'
  )
}

/** Una entrada de la nube solo se acepta si tiene la forma exacta de estadísticas. */
export function isValidStatsEntry(entry) {
  return (
    isPlainObject(entry) &&
    Number.isInteger(entry.attempts) &&
    Number.isInteger(entry.correct) &&
    Number.isInteger(entry.wrong) &&
    (entry.lastResult === 'correct' || entry.lastResult === 'wrong') &&
    typeof entry.lastReviewedAt === 'string'
  )
}

function newerEntry(local, remote) {
  if (!local) {
    return remote
  }
  if (!remote) {
    return local
  }
  return remote.lastReviewedAt > local.lastReviewedAt ? remote : local
}

/** Une dos almacenes por tarjeta: gana la entrada con la fecha de repaso más reciente. */
export function mergeSrsStores(localStore, remoteStore) {
  const cardIds = new Set([...Object.keys(localStore), ...Object.keys(remoteStore)])
  return Object.fromEntries(
    [...cardIds].map((cardId) => [cardId, newerEntry(localStore[cardId], remoteStore[cardId])]),
  )
}

export function getCardStats(cardId, store = readStore()) {
  return { ...EMPTY_STATS, ...store[cardId] }
}

export function recordCardResult(cardId, isCorrect, now = new Date().toISOString()) {
  const store = readStore()
  const previous = getCardStats(cardId, store)
  const next = {
    attempts: previous.attempts + 1,
    correct: previous.correct + (isCorrect ? 1 : 0),
    wrong: previous.wrong + (isCorrect ? 0 : 1),
    lastResult: isCorrect ? 'correct' : 'wrong',
    lastReviewedAt: now,
  }
  writeStore({ ...store, [cardId]: next })
  return next
}

/** Marca una tarjeta como repasada: sale de Enemigos sin inventar aciertos. */
export function markCardReviewed(cardId, now = new Date().toISOString()) {
  const store = readStore()
  const next = { ...getCardStats(cardId, store), lastResult: 'correct', lastReviewedAt: now }
  writeStore({ ...store, [cardId]: next })
  return next
}

/** Tarjetas con fallos cuyo último resultado no fue acierto, de menor a mayor tasa de acierto. */
export function getPersonalEnemies(allCards, store = readStore()) {
  return allCards
    .map((card) => ({ card, stats: getCardStats(card.id, store) }))
    .filter(({ stats }) => isEnemy(stats))
    .sort(
      (first, second) =>
        accuracyOf(first.stats) - accuracyOf(second.stats) ||
        second.stats.wrong - first.stats.wrong,
    )
}

/** Enemigos primero, luego nunca practicadas y, para completar, las repasadas hace más tiempo. */
export function getQuick5MinQueue(allCards, count = DEFAULT_QUICK_ROUND_SIZE, store = readStore()) {
  const enemies = getPersonalEnemies(allCards, store).map(({ card }) => card)
  const enemyIds = new Set(enemies.map((card) => card.id))
  const untouched = allCards.filter(
    (card) => getCardStats(card.id, store).attempts === 0 && !enemyIds.has(card.id),
  )
  const practiced = allCards
    .filter((card) => getCardStats(card.id, store).attempts > 0 && !enemyIds.has(card.id))
    .sort(
      (first, second) =>
        getCardStats(first.id, store).lastReviewedAt.localeCompare(
          getCardStats(second.id, store).lastReviewedAt,
        ),
    )

  return [...enemies, ...untouched, ...practiced].slice(0, count)
}

export function getProgressSummary(allCards, store = readStore()) {
  const statsList = allCards.map((card) => getCardStats(card.id, store))
  const practiced = statsList.filter((stats) => stats.attempts > 0).length
  const mastered = statsList.filter(isMastered).length

  return {
    total: allCards.length,
    practiced,
    mastered,
    pending: allCards.length - mastered,
  }
}
