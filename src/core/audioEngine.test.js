import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AUDIO_RATES } from '../config/appConfig.js'
import { isSpeechSupported, speak, stopSpeech } from './audioEngine.js'

class FakeUtterance {
  constructor(text) {
    this.text = text
  }
}

describe('audioEngine', () => {
  let synth

  beforeEach(() => {
    synth = { speak: vi.fn(), cancel: vi.fn() }
    vi.stubGlobal('speechSynthesis', synth)
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('reports support when speech synthesis is available', () => {
    expect(isSpeechSupported()).toBe(true)
  })

  it('speaks the text in zh-TW at normal rate by default', () => {
    speak('你好')

    const utterance = synth.speak.mock.calls[0][0]
    expect(utterance.text).toBe('你好')
    expect(utterance.lang).toBe('zh-TW')
    expect(utterance.rate).toBe(AUDIO_RATES.normal)
  })

  it('uses the slow rate when asked for it', () => {
    speak('你好', { rate: AUDIO_RATES.slow })

    expect(synth.speak.mock.calls[0][0].rate).toBe(0.7)
  })

  it('cancels any speech in progress before speaking new text', () => {
    speak('第一句')

    expect(synth.cancel).toHaveBeenCalledTimes(1)
    expect(synth.speak).toHaveBeenCalledTimes(1)
  })

  it('calls onEnd when the utterance finishes', () => {
    const onEnd = vi.fn()
    speak('你好', { onEnd })

    synth.speak.mock.calls[0][0].onend()

    expect(onEnd).toHaveBeenCalledTimes(1)
  })

  it('does nothing and returns false when the text is empty', () => {
    const spoke = speak('')

    expect(spoke).toBe(false)
    expect(synth.speak).not.toHaveBeenCalled()
  })

  it('returns false instead of throwing when the browser has no speech synthesis', () => {
    vi.unstubAllGlobals()

    expect(isSpeechSupported()).toBe(false)
    expect(speak('你好')).toBe(false)
  })

  it('stops any speech in progress', () => {
    stopSpeech()

    expect(synth.cancel).toHaveBeenCalledTimes(1)
  })
})
