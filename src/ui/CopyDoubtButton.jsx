import { useEffect, useState } from 'react'
import { buildDoubtPrompt } from '../core/contextPrompt.js'

const FEEDBACK_DURATION_MS = 2500
const FEEDBACK_LABELS = Object.freeze({
  copied: '¡Copiado! Pégalo en Gemini Pro',
  error: 'No se pudo copiar',
})

export default function CopyDoubtButton({ card }) {
  const [status, setStatus] = useState(null)

  useEffect(() => {
    if (!status) {
      return undefined
    }
    const timerId = setTimeout(() => setStatus(null), FEEDBACK_DURATION_MS)
    return () => clearTimeout(timerId)
  }, [status])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(buildDoubtPrompt(card))
      setStatus('copied')
    } catch {
      setStatus('error')
    }
  }

  const label = status ? FEEDBACK_LABELS[status] : 'Copiar duda'

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="min-h-11 rounded-xl border-2 border-black bg-[#FFD27D] px-4 py-2 text-sm font-bold text-black shadow-[2px_2px_0_0_#000]"
    >
      {label}
    </button>
  )
}
