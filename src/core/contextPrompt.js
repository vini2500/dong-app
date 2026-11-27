/**
 * Construye el texto que el botón "Copiar duda" deja en el portapapeles
 * para pegarlo en Gemini Pro. No llama a ninguna API.
 */
export function buildDoubtPrompt(card) {
  if (!card?.pinyin) {
    throw new TypeError('buildDoubtPrompt requiere una tarjeta con pinyin')
  }

  const contextNote = card.context_note ?? {}
  const taiwanLocal = card.taiwan_local ?? {}

  return [
    'Soy hispanohablante y estoy aprendiendo mandarín tradicional taiwanés (zh-TW). ' +
      'Aún no leo caracteres chinos, así que apóyate en el pinyin con tonos.',
    'Responde en español y, si ayuda, cita el inglés.',
    '',
    `Frase: ${card.pinyin}`,
    `Caracteres: ${card.traditional}`,
    `Significado: ${card.spanish} (EN: ${card.english})`,
    `Escena: ${contextNote.scene ?? ''}`,
    `Nota de contexto: ${contextNote.why_not_literal ?? ''}`,
    `Versión de calle en Taiwán: ${taiwanLocal.street_version_pinyin ?? ''} (${taiwanLocal.street_version_traditional ?? ''})`,
    '',
    'Mi duda es: ',
  ].join('\n')
}
