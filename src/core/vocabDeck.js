import vocabData from '../data/vocab.json'

export const ALL_UNITS_ID = 'all'

export const DIRECTION = Object.freeze({
  ZH_TO_ES: 'zh-to-es',
  ES_TO_ZH: 'es-to-zh',
})

const UNIT_TITLE_PREFIX_PATTERN = /^Unidad \d+:\s*/
const UNITS = Object.freeze([...vocabData.units].sort((a, b) => a.order - b.order))
const ITEMS = Object.freeze(vocabData.items)

export function getVocabUnits() {
  return UNITS
}

export function getVocabItems(unitId) {
  if (unitId === ALL_UNITS_ID) {
    return ITEMS
  }
  return ITEMS.filter((item) => item.unit === unitId)
}

/** Etiqueta corta para el selector, por ejemplo "U1 · Comida y Restaurantes". */
export function unitShortLabel(unit) {
  return `U${unit.order} · ${unit.title_es.replace(UNIT_TITLE_PREFIX_PATTERN, '')}`
}

export function countMastered(items, masteredIds) {
  const masteredSet = new Set(masteredIds)
  return items.filter((item) => masteredSet.has(item.id)).length
}

/**
 * Baraja de tarjetas: filtra las aprendidas si `onlyReview` está activo y
 * respeta el orden de `orderIds` cuando el usuario mezcló la unidad.
 */
export function buildFlashcardDeck({ items, onlyReview, masteredIds, orderIds = null }) {
  const masteredSet = new Set(masteredIds)
  const visible = onlyReview ? items.filter((item) => !masteredSet.has(item.id)) : items
  if (!orderIds) {
    return visible
  }
  const position = new Map(orderIds.map((id, index) => [id, index]))
  const positionOf = (item) => position.get(item.id) ?? orderIds.length
  return [...visible].sort((a, b) => positionOf(a) - positionOf(b))
}

// Sin tonos ni acentos: "xi huan" encuentra "xǐ huān" y "educacion" encuentra "Educación".
const foldText = (text) => text.normalize('NFD').replace(/\p{Mn}/gu, '').toLowerCase()

export function searchVocab(items, query) {
  const needle = foldText(query.trim())
  if (!needle) {
    return items
  }
  return items.filter((item) =>
    [item.traditional, item.pinyin, item.spanish, item.english].some((field) =>
      foldText(field).includes(needle),
    ),
  )
}
