import { useEffect } from 'react'
import CopyDoubtButton from './CopyDoubtButton.jsx'
import SpeakButton from './SpeakButton.jsx'

function Section({ title, children }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-xs font-bold tracking-widest uppercase">{title}</h3>
      {children}
    </section>
  )
}

export default function ContextSheet({ card, layers, onClose }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const { context_note: note, taiwan_local: local, qa_pair: qa } = card

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="context-sheet-title"
        onClick={(event) => event.stopPropagation()}
        className="animate-sheet-up flex max-h-[85dvh] w-full max-w-md flex-col gap-5 overflow-y-auto rounded-t-3xl border-2 border-black bg-white p-5 shadow-[4px_4px_0_0_#000]"
      >
        <div className="mx-auto h-1.5 w-12 rounded-full bg-black/30" aria-hidden="true" />

        <header className="flex items-center justify-between gap-3">
          <h2 id="context-sheet-title" className="text-xl font-black">
            Contexto y giro en Taiwán
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-full border-2 border-black px-4 font-bold"
          >
            Cerrar
          </button>
        </header>

        <Section title="Escena">
          <p>{note.scene}</p>
          <p className="text-sm text-neutral-700">{note.why_not_literal}</p>
        </Section>

        <p className="rounded-xl border-2 border-black bg-[#FFF3B0] p-3 text-sm">
          <span className="font-bold">Truco de tonos: </span>
          <span>{note.pronunciation_tip}</span>
        </p>

        <Section title="Giro en Taiwán · Tamsui">
          {layers.pinyin && <p className="font-bold">{local.street_version_pinyin}</p>}
          {layers.traditional && (
            <p className="font-zh text-lg">{local.street_version_traditional}</p>
          )}
          <p className="text-sm text-neutral-700">{local.tamsui_note}</p>
          <SpeakButton text={local.street_version_traditional} label="Escuchar versión de calle" />
        </Section>

        <Section title="Conversación">
          {layers.pinyin && <p className="font-bold">{qa.partner_pinyin}</p>}
          {layers.traditional && <p className="font-zh">{qa.partner_traditional}</p>}
          {layers.spanish && <p className="text-sm">{qa.partner_spanish}</p>}
          {layers.english && <p className="text-sm text-neutral-600">{qa.partner_english}</p>}
          <SpeakButton text={qa.partner_traditional} label="Escuchar respuesta" />
        </Section>

        <CopyDoubtButton card={card} />
      </div>
    </div>
  )
}
