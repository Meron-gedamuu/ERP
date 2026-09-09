import type { CSSProperties } from 'react'

export type DocumentPalette = {
  primary: string
  primaryDark: string
  secondary: string
  text: string
  muted: string
  hairline: string
  paper: string
  ivory: string
  tableHeaderBg: string
  onPrimary: string
}

const DEFAULT_PRIMARY = '#239B56'
const DEFAULT_SECONDARY = '#1e293b'
const DEFAULT_TEXT = '#1f2937'

function clamp(value: number) {
  return Math.max(0, Math.min(255, Math.round(value)))
}

function hexToRgb(hex: string): [number, number, number] | null {
  const value = hex?.replace('#', '').trim()
  if (!value) return null
  const normalized = value.length === 3
    ? value.split('').map((char) => char + char).join('')
    : value
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return null
  return [
    parseInt(normalized.slice(0, 2), 16),
    parseInt(normalized.slice(2, 4), 16),
    parseInt(normalized.slice(4, 6), 16),
  ]
}

function rgbToHex(r: number, g: number, b: number) {
  return `#${[r, g, b].map((channel) => clamp(channel).toString(16).padStart(2, '0')).join('')}`
}

function mixHex(hex: string, withHex: string, amount: number) {
  const from = hexToRgb(hex)
  const to = hexToRgb(withHex)
  if (!from || !to) return hex
  return rgbToHex(
    from[0] + (to[0] - from[0]) * amount,
    from[1] + (to[1] - from[1]) * amount,
    from[2] + (to[2] - from[2]) * amount,
  )
}

function darkenHex(hex: string, amount: number) {
  return mixHex(hex, '#000000', amount)
}

function luminance(hex: string) {
  const rgb = hexToRgb(hex)
  if (!rgb) return 0
  return (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255
}

export function getDocumentPalette(brandingDetails?: any): DocumentPalette {
  const primary = brandingDetails?.primaryColor || DEFAULT_PRIMARY
  const secondary = brandingDetails?.secondaryColor || DEFAULT_SECONDARY
  const text = brandingDetails?.textColor || DEFAULT_TEXT
  return {
    primary,
    primaryDark: darkenHex(primary, 0.28),
    secondary,
    text,
    muted: mixHex(text, '#8b8b8b', 0.45),
    hairline: mixHex(primary, '#e8e4de', 0.72),
    paper: '#ffffff',
    ivory: mixHex(primary, '#ffffff', 0.94),
    tableHeaderBg: mixHex(primary, '#ffffff', 0.88),
    onPrimary: luminance(primary) > 0.62 ? '#1f2937' : '#ffffff',
  }
}

export function documentPaletteCssVars(palette: DocumentPalette) {
  return {
    '--doc-primary': palette.primary,
    '--doc-primary-dark': palette.primaryDark,
    '--doc-secondary': palette.secondary,
    '--doc-text': palette.text,
    '--doc-muted': palette.muted,
    '--doc-hairline': palette.hairline,
    '--doc-paper': palette.paper,
    '--doc-ivory': palette.ivory,
    '--doc-table-header': palette.tableHeaderBg,
    '--doc-on-primary': palette.onPrimary,
  } as CSSProperties
}
