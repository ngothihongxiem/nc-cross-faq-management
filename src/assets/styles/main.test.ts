import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const css = readFileSync(new URL('./main.css', import.meta.url), 'utf8')

// The custom properties of :root, with the dark block's on top for dark mode.
function tokensOf(scheme: 'light' | 'dark'): Record<string, string> {
  const props = (block: string) =>
    Object.fromEntries([...block.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2]!.trim()]))
  const light = props(css.match(/^:root\s*\{([^}]*)\}/m)?.[1] ?? '')
  const dark = props(css.match(/prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([^}]*)\}/)?.[1] ?? '')
  return scheme === 'light' ? light : { ...light, ...dark }
}

// WCAG 2 contrast ratio of two #rrggbb colours.
function contrastRatio(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
  }
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi! + 0.05) / (lo! + 0.05)
}

describe('contrastRatio', () => {
  it('is 21 for black on white and 1 for a colour on itself', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrastRatio('#1f8a70', '#1f8a70')).toBeCloseTo(1, 5)
  })
})

// The palette, in light mode.
describe('palette', () => {
  it('is the green one', () => {
    const t = tokensOf('light')
    expect([t['--paper'], t['--ink'], t['--muted'], t['--line'], t['--accent-ink'], t['--nav'], t['--highlight']]).toEqual([
      '#f3f6f0',
      '#172d2a',
      '#526962',
      '#dce6df',
      '#11604d',
      '#122d28',
      '#d4ee94',
    ])
  })
})

// Every text colour keeps WCAG AA for normal text (4.5:1) on the backgrounds it is used on.
const TEXT_ON: [text: string, backgrounds: string[]][] = [
  ['--ink', ['--paper', '--card', '--soft', '--accent-wash']],
  ['--muted', ['--paper', '--card', '--soft', '--accent-wash']],
  ['--accent-ink', ['--card', '--soft', '--accent-wash']],
  ['--on-button', ['--button', '--button-hover']],
  ['--warn', ['--warn-wash']],
  ['--danger', ['--danger-wash', '--card']],
  ['--nav-ink', ['--nav']],
  ['--nav-muted', ['--nav', '--nav-active']],
  ['--nav-active-ink', ['--nav-active']],
  ['--on-highlight', ['--highlight']],
  ['--banner-ink', ['--banner']],
  ['--banner-muted', ['--banner']],
  ['--highlight', ['--banner', '--nav-active']],
]

describe('text colours', () => {
  for (const scheme of ['light', 'dark'] as const) {
    it(`stay readable in ${scheme} mode`, () => {
      const t = tokensOf(scheme)
      for (const [text, backgrounds] of TEXT_ON) {
        for (const background of backgrounds) {
          expect(t[text], text).toMatch(/^#[0-9a-f]{6}$/i)
          expect(t[background], background).toMatch(/^#[0-9a-f]{6}$/i)
          expect(contrastRatio(t[text]!, t[background]!), `${text} on ${background}`).toBeGreaterThanOrEqual(4.5)
        }
      }
    })
  }
})

// Native parts (scrollbars, select menus, the search box's clear button) follow the mode.
describe('color-scheme', () => {
  it('is light, then dark in dark mode', () => {
    expect(css.match(/^:root\s*\{([^}]*)\}/m)?.[1]).toMatch(/color-scheme:\s*light;/)
    expect(css.match(/prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([^}]*)\}/)?.[1]).toMatch(/color-scheme:\s*dark;/)
  })
})

// Colours come from the tokens only, so dark mode reaches every component.
describe('components', () => {
  const srcDir = fileURLToPath(new URL('../../', import.meta.url))
  const vueFiles = readdirSync(srcDir, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.vue'))

  it('are found', () => {
    expect(vueFiles.length).toBeGreaterThan(5)
  })

  it('take their colours from the tokens only', () => {
    for (const file of vueFiles) {
      const text = readFileSync(join(srcDir, file), 'utf8')
      expect(text.match(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?)\(/gi), file).toBeNull()
    }
  })
})
