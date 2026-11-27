import { speak } from '../core/audioEngine.js'
import SpeakerIcon from './SpeakerIcon.jsx'

export default function SpeakButton({ text, label }) {
  return (
    <button
      type="button"
      onClick={() => speak(text)}
      className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border-2 border-black bg-[#93E1FF] px-4 text-sm font-bold text-black shadow-[2px_2px_0_0_#000]"
    >
      <SpeakerIcon />
      {label}
    </button>
  )
}
