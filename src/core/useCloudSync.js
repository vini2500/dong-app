import { useCallback, useEffect, useState } from 'react'
import { describeError, syncProgress } from './supabaseSync.js'

const DISABLED_STATUS = Object.freeze({ kind: 'disabled', message: '', syncedAt: null })
const SIGNED_OUT_STATUS = Object.freeze({ kind: 'signed-out', message: '', syncedAt: null })
const IDLE_STATUS = Object.freeze({ kind: 'idle', message: '', syncedAt: null })
// Estados que se muestran aunque no haya sesión (envío de enlace y sus errores).
const SIGNED_OUT_VISIBLE_KINDS = new Set(['sending', 'link-sent', 'error'])

function errorStatus(error) {
  return { kind: 'error', message: describeError(error), syncedAt: null }
}

/**
 * Estado de la sesión y de la sincronización con Supabase. Con client null la app
 * funciona en modo local y el hook no hace ninguna llamada de red.
 */
export function useCloudSync(client) {
  const [userId, setUserId] = useState(null)
  const [status, setStatus] = useState(IDLE_STATUS)

  const runSync = useCallback(
    async (activeUserId) => {
      setStatus({ kind: 'syncing', message: 'Sincronizando…', syncedAt: null })
      try {
        const { syncedAt } = await syncProgress(client, activeUserId)
        setStatus({ kind: 'synced', message: 'Sincronizado', syncedAt })
      } catch (error) {
        setStatus(errorStatus(error))
      }
    },
    [client],
  )

  const handleSignedIn = useCallback(
    (signedInUserId) => {
      setUserId(signedInUserId)
      runSync(signedInUserId)
    },
    [runSync],
  )

  // Las sincronizaciones se disparan desde eventos de sesión, no desde el cuerpo de un efecto.
  useEffect(() => {
    if (!client) {
      return undefined
    }
    let isActive = true
    client.auth
      .getSession()
      .then(({ data }) => {
        const sessionUserId = data.session?.user?.id ?? null
        if (isActive && sessionUserId) {
          handleSignedIn(sessionUserId)
        }
      })
      .catch((error) => {
        if (isActive) {
          setStatus(errorStatus(error))
        }
      })
    const { data } = client.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session?.user?.id) {
        handleSignedIn(session.user.id)
      }
      if (event === 'SIGNED_OUT') {
        setUserId(null)
      }
    })
    return () => {
      isActive = false
      data.subscription.unsubscribe()
    }
  }, [client, handleSignedIn])

  useEffect(() => {
    if (!client || !userId) {
      return undefined
    }
    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') {
        runSync(userId)
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [client, userId, runSync])

  const sendMagicLink = useCallback(
    async (email) => {
      if (!client) {
        return
      }
      setStatus({ kind: 'sending', message: 'Enviando enlace…', syncedAt: null })
      try {
        const { error } = await client.auth.signInWithOtp({
          email,
          options: { emailRedirectTo: window.location.origin },
        })
        setStatus(
          error
            ? errorStatus(error)
            : {
                kind: 'link-sent',
                message: 'Revisa tu correo: te enviamos un enlace para entrar.',
                syncedAt: null,
              },
        )
      } catch (error) {
        setStatus(errorStatus(error))
      }
    },
    [client],
  )

  const signOut = useCallback(async () => {
    if (!client) {
      return
    }
    try {
      await client.auth.signOut()
      setUserId(null)
      setStatus(IDLE_STATUS)
    } catch (error) {
      setStatus(errorStatus(error))
    }
  }, [client])

  const syncNow = useCallback(() => (userId ? runSync(userId) : undefined), [userId, runSync])

  let viewStatus = SIGNED_OUT_STATUS
  if (!client) {
    viewStatus = DISABLED_STATUS
  } else if (userId || SIGNED_OUT_VISIBLE_KINDS.has(status.kind)) {
    viewStatus = status
  }

  return {
    status: viewStatus,
    isSignedIn: Boolean(userId),
    sendMagicLink,
    signOut,
    syncNow,
  }
}
