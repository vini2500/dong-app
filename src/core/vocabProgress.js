// Progreso de vocabulario aislado del progreso de misiones (SRS).
export const VOCAB_MASTERED_STORAGE_KEY = 'dong_vocab_mastered_v1'

const isNonEmptyString = (value) => typeof value === 'string' && value.length > 0

/** Devuelve los ids de palabras aprendidas. Lista vacía si no hay datos válidos o no hay almacenamiento. */
export function readMasteredIds() {
  try {
    const parsed = JSON.parse(localStorage.getItem(VOCAB_MASTERED_STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? [...new Set(parsed.filter(isNonEmptyString))] : []
  } catch {
    // Sin localStorage o con datos dañados el progreso de vocabulario empieza vacío en esta sesión.
    return []
  }
}

export function writeMasteredIds(masteredIds) {
  try {
    localStorage.setItem(VOCAB_MASTERED_STORAGE_KEY, JSON.stringify(masteredIds))
  } catch {
    // Sin localStorage la selección solo vive mientras la pestaña esté abierta.
  }
}

/** Devuelve una nueva lista con el id marcado o desmarcado. No modifica la original. */
export function updateMasteredIds(masteredIds, itemId, isMastered) {
  const withoutItem = masteredIds.filter((id) => id !== itemId)
  return isMastered ? [...withoutItem, itemId] : withoutItem
}
