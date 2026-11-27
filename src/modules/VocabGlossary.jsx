import { useState } from 'react'
import PopCard from '../ui/PopCard.jsx'
import SpeakButton from '../ui/SpeakButton.jsx'
import { searchVocab } from '../core/vocabDeck.js'

export default function VocabGlossary({ items, masteredIds, onSetMastered }) {
  const [query, setQuery] = useState('')
  const masteredSet = new Set(masteredIds)
  const results = searchVocab(items, query)

  return (
    <section className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm font-bold">
        Buscar
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Español, inglés, pinyin o 繁體"
          className="min-h-11 rounded-full border-2 border-black bg-white px-4 text-base font-normal"
        />
      </label>

      {results.length === 0 ? (
        <PopCard className="p-5">
          <p>{`Sin resultados para «${query}».`}</p>
        </PopCard>
      ) : (
        <ul className="flex flex-col gap-3">
          {results.map((item) => (
            <li key={item.id}>
              <VocabRow
                item={item}
                isMastered={masteredSet.has(item.id)}
                onToggle={(isMastered) => onSetMastered(item.id, isMastered)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function VocabRow({ item, isMastered, onToggle }) {
  return (
    <PopCard className="flex flex-col gap-2 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <p className="font-zh text-2xl leading-tight font-black">{item.traditional}</p>
          <p className="text-sm font-bold">{item.pinyin}</p>
        </div>
        <label className="flex min-h-11 items-center gap-2 text-sm font-bold">
          <input
            type="checkbox"
            checked={isMastered}
            onChange={(event) => onToggle(event.target.checked)}
            aria-label={`Marcar ${item.traditional} como aprendida`}
            className="size-5 accent-black"
          />
          Aprendida
        </label>
      </div>
      <p>{item.spanish}</p>
      <p className="text-sm text-neutral-700">{item.english}</p>
      <SpeakButton text={item.traditional} label="Audio" />
    </PopCard>
  )
}
