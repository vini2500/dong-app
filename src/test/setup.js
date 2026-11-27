import { cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'

// Vitest no activa `globals`, así que RTL no limpia el DOM solo entre pruebas.
afterEach(() => {
  cleanup()
  localStorage.clear()
})
