import { useState } from 'react'
import PopCard from './PopCard.jsx'

function formatTime(isoDate) {
  return new Date(isoDate).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })
}

function describeStatus(status) {
  switch (status.kind) {
    case 'disabled':
      return 'Modo local: la nube no está configurada. Tu progreso se guarda solo en este dispositivo.'
    case 'signed-out':
      return 'Entra con tu correo para respaldar tu progreso en la nube.'
    case 'sending':
    case 'link-sent':
      return status.message
    case 'syncing':
      return 'Sincronizando…'
    case 'synced':
      return `Sincronizado a las ${formatTime(status.syncedAt)}`
    case 'error':
      return `Error: ${status.message}`
    default:
      return ''
  }
}

export default function CloudPanel({ cloud }) {
  const { status, isSignedIn, sendMagicLink, signOut, syncNow } = cloud
  const [email, setEmail] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const trimmedEmail = email.trim()
    if (trimmedEmail) {
      sendMagicLink(trimmedEmail)
    }
  }

  return (
    <PopCard className="flex flex-col gap-4 p-5">
      <h2 className="text-xl font-black">Nube / Respaldo</h2>
      <p role="status" className="text-sm font-bold">
        {describeStatus(status)}
      </p>

      {status.kind === 'signed-out' && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          <label htmlFor="cloud-email" className="text-sm font-bold">
            Correo
          </label>
          <input
            id="cloud-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="min-h-11 rounded-xl border-2 border-black px-3"
          />
          <button
            type="submit"
            disabled={!email.trim()}
            className="min-h-11 rounded-xl border-2 border-black bg-[#93E1FF] px-4 font-bold disabled:opacity-40"
          >
            Enviar enlace mágico
          </button>
        </form>
      )}

      {isSignedIn && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => syncNow()}
            className="min-h-11 rounded-xl border-2 border-black bg-[#FFE135] px-4 font-bold"
          >
            Sincronizar ahora
          </button>
          <button
            type="button"
            onClick={() => signOut()}
            className="min-h-11 rounded-xl border-2 border-black bg-white px-4 font-bold"
          >
            Cerrar sesión
          </button>
        </div>
      )}
    </PopCard>
  )
}
