import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import manifest from '../public/manifest.json'

const PROJECT_ROOT = process.cwd()

describe('PWA manifest', () => {
  it('is a standalone app named Dòng (動) with the brand colors', () => {
    expect(manifest.name).toBe('Dòng (動)')
    expect(manifest.short_name).toBe('Dòng')
    expect(manifest.display).toBe('standalone')
    expect(manifest.background_color).toBe('#FFD27D')
    expect(manifest.theme_color).toBe('#18181B')
  })

  it('declares 192 and 512 px PNG icons that exist in public/', () => {
    for (const size of ['192x192', '512x512']) {
      const icon = manifest.icons.find((item) => item.sizes === size)

      expect(icon, `missing ${size} icon`).toBeDefined()
      expect(icon.type).toBe('image/png')
      expect(existsSync(join(PROJECT_ROOT, 'public', icon.src))).toBe(true)
    }
  })

  it('is linked from index.html together with the theme color', () => {
    const html = readFileSync(join(PROJECT_ROOT, 'index.html'), 'utf8')

    expect(html).toContain('rel="manifest" href="/manifest.json"')
    expect(html).toContain('name="theme-color" content="#18181B"')
  })

  it('ships a service worker and registers it so the browser can install the app', () => {
    const main = readFileSync(join(PROJECT_ROOT, 'src', 'main.jsx'), 'utf8')

    expect(existsSync(join(PROJECT_ROOT, 'public', 'sw.js'))).toBe(true)
    expect(main).toContain("serviceWorker.register('/sw.js')")
  })
})
