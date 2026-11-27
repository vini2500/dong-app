import { createClient } from '@supabase/supabase-js'
import { readStoredMissionId, writeActiveMissionId } from './activeMission.js'
import {
  isPlainObject,
  isValidStatsEntry,
  mergeSrsStores,
  readStore,
  writeStore,
} from './srsEngine.js'

export const SUPABASE_TABLE = 'dong_progress'

const EMPTY_REMOTE = Object.freeze({ srs: Object.freeze({}), activeMissionId: null })
const UNKNOWN_ERROR_MESSAGE = 'Error desconocido de sincronización'

/** Devuelve la configuración o null si falta alguna variable: la app sigue en modo local. */
export function getSupabaseConfig(env = import.meta.env) {
  const url = env.VITE_SUPABASE_URL?.trim()
  const anonKey = env.VITE_SUPABASE_ANON_KEY?.trim()
  return url && anonKey ? { url, anonKey } : null
}

export function createSupabaseClient(config) {
  if (!config) {
    return null
  }
  return createClient(config.url, config.anonKey, {
    auth: { persistSession: true, autoRefreshToken: true },
  })
}

/** Lo que llega de la nube no es de fiar: solo se aceptan entradas con la forma correcta. */
export function parseRemotePayload(payload) {
  if (!isPlainObject(payload)) {
    return EMPTY_REMOTE
  }
  const srs = isPlainObject(payload.srs)
    ? Object.fromEntries(
        Object.entries(payload.srs).filter(([, entry]) => isValidStatsEntry(entry)),
      )
    : {}
  const activeMissionId = typeof payload.activeMissionId === 'string' ? payload.activeMissionId : null
  return { srs, activeMissionId }
}

function readLocalSnapshot() {
  return { srs: readStore(), activeMissionId: readStoredMissionId() }
}

/**
 * Une el progreso local con el de la nube, guarda el resultado en ambos sitios
 * y lo sube. Lanza el error de Supabase si la lectura o la escritura fallan.
 */
export async function syncProgress(client, userId, now = new Date().toISOString()) {
  const local = readLocalSnapshot()
  const { data, error: readError } = await client
    .from(SUPABASE_TABLE)
    .select('payload')
    .eq('user_id', userId)
    .maybeSingle()
  if (readError) {
    throw readError
  }

  const remote = parseRemotePayload(data?.payload)
  const merged = {
    srs: mergeSrsStores(local.srs, remote.srs),
    activeMissionId: local.activeMissionId ?? remote.activeMissionId,
  }
  writeStore(merged.srs)
  if (merged.activeMissionId) {
    writeActiveMissionId(merged.activeMissionId)
  }

  const { error: writeError } = await client.from(SUPABASE_TABLE).upsert(
    { user_id: userId, payload: merged, updated_at: now },
    { onConflict: 'user_id' },
  )
  if (writeError) {
    throw writeError
  }
  return { syncedAt: now }
}

/** Acepta Error de JavaScript y también los errores de Supabase, que traen un campo message. */
export function describeError(error) {
  if (typeof error?.message === 'string' && error.message) {
    return error.message
  }
  return UNKNOWN_ERROR_MESSAGE
}
