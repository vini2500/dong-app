import { cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'

// Las pruebas corren sin credenciales de Supabase para ejecutar la app en modo local y sin red.
vi.stubEnv('VITE_SUPABASE_URL', '')
vi.stubEnv('VITE_SUPABASE_ANON_KEY', '')

// Vitest no activa `globals`, así que RTL no limpia el DOM solo entre pruebas.
afterEach(() => {
  cleanup()
  localStorage.clear()
})
