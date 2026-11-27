import { useState } from 'react'
import VocabFlashcards from '../modules/VocabFlashcards.jsx'
import VocabGlossary from '../modules/VocabGlossary.jsx'
import {
  ALL_UNITS_ID,
  countMastered,
  getVocabItems,
  getVocabUnits,
  unitShortLabel,
} from '../core/vocabDeck.js'
import { readMasteredIds, updateMasteredIds, writeMasteredIds } from '../core/vocabProgress.js'

const MODES = Object.freeze({ FLASHCARDS: 'flashcards', LIST: 'list' })

const MODE_OPTIONS = Object.freeze([
  { id: MODES.FLASHCARDS, label: 'Flashcards' },
  { id: MODES.LIST, label: 'Lista' },
])

const UNITS = getVocabUnits()

export default function VocabView() {
  const [unitId, setUnitId] = useState(ALL_UNITS_ID)
  const [mode, setMode] = useState(MODES.FLASHCARDS)
  const [masteredIds, setMasteredIds] = useState(readMasteredIds)
  const items = getVocabItems(unitId)
  const masteredCount = countMastered(items, masteredIds)

  function handleSetMastered(itemId, isMastered) {
    const nextIds = updateMasteredIds(masteredIds, itemId, isMastered)
    setMasteredIds(nextIds)
    writeMasteredIds(nextIds)
  }

  return (
    <section className="flex flex-col gap-5 px-4 pt-8 pb-32">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-bold tracking-widest uppercase">Vocabulario</p>
        <h1 className="text-2xl leading-tight font-black">Vocab</h1>
        <p className="text-sm font-bold">{`${masteredCount} / ${items.length} aprendidas`}</p>
      </header>

      <label className="flex flex-col gap-1 text-sm font-bold">
        Unidad
        <select
          value={unitId}
          onChange={(event) => setUnitId(event.target.value)}
          className="min-h-11 rounded-full border-2 border-black bg-white px-4 text-base font-normal"
        >
          <option value={ALL_UNITS_ID}>Todas las unidades</option>
          {UNITS.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unitShortLabel(unit)}
            </option>
          ))}
        </select>
      </label>

      <div role="group" aria-label="Modo" className="flex gap-2">
        {MODE_OPTIONS.map(({ id, label }) => {
          const isActive = mode === id
          return (
            <button
              key={id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setMode(id)}
              className={`min-h-11 flex-1 rounded-full border-2 border-black px-4 text-sm font-bold ${
                isActive ? 'bg-black text-white' : 'bg-white text-black'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>

      {/* key por unidad: cada cambio de unidad empieza con la baraja y la búsqueda limpias. */}
      {mode === MODES.FLASHCARDS ? (
        <VocabFlashcards
          key={unitId}
          items={items}
          masteredIds={masteredIds}
          onSetMastered={handleSetMastered}
        />
      ) : (
        <VocabGlossary
          key={unitId}
          items={items}
          masteredIds={masteredIds}
          onSetMastered={handleSetMastered}
        />
      )}
    </section>
  )
}
