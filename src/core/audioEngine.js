import { AUDIO_RATES } from '../config/appConfig.js'

const ZH_TW_LANG = 'zh-TW'

export function isSpeechSupported() {
  return (
    typeof globalThis.speechSynthesis !== 'undefined' &&
    typeof globalThis.SpeechSynthesisUtterance !== 'undefined'
  )
}

/**
 * Lee un texto en zh-TW con la Web Speech API.
 * Devuelve false si no hay nada que leer o el navegador no soporta voz.
 */
export function speak(text, { rate = AUDIO_RATES.normal, onEnd } = {}) {
  if (!text || !isSpeechSupported()) {
    return false
  }

  globalThis.speechSynthesis.cancel()
  const utterance = new globalThis.SpeechSynthesisUtterance(text)
  utterance.lang = ZH_TW_LANG
  utterance.rate = rate
  if (onEnd) {
    utterance.onend = onEnd
  }
  globalThis.speechSynthesis.speak(utterance)
  return true
}

export function stopSpeech() {
  if (isSpeechSupported()) {
    globalThis.speechSynthesis.cancel()
  }
}
