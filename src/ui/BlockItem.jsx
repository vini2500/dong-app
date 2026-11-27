import { speak } from '../core/audioEngine.js'
import SpeakerIcon from './SpeakerIcon.jsx'

export default function BlockItem({ block, layers }) {
  return (
    <li>
      <button
        type="button"
        aria-label={`Escuchar ${block.pinyin}`}
        onClick={() => speak(block.traditional)}
        className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border-2 border-black bg-white px-3 py-2 text-left"
      >
        <span className="flex flex-col">
          {layers.pinyin && <span className="font-bold">{block.pinyin}</span>}
          {layers.traditional && <span className="font-zh">{block.traditional}</span>}
          {layers.spanish && <span className="text-sm">{block.role_es}</span>}
          {layers.english && <span className="text-sm text-neutral-600">{block.literal}</span>}
        </span>
        <SpeakerIcon className="h-5 w-5 shrink-0" />
      </button>
    </li>
  )
}
