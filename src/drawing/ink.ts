export const INKS = [
  { name: 'Black', value: '#111111' },
  { name: 'Red', value: '#d92d20' },
  { name: 'Orange', value: '#e07a12' },
  { name: 'Green', value: '#17803d' },
  { name: 'Blue', value: '#1d4ed8' },
  { name: 'Purple', value: '#7c3aed' },
] as const

export const WIDTHS = [
  { name: 'Thin', value: 2 },
  { name: 'Medium', value: 4 },
  { name: 'Thick', value: 8 },
] as const

export type Tool = 'pen' | 'eraser' | 'hand'

export const DEFAULT_INK = INKS[0].value
export const DEFAULT_WIDTH = WIDTHS[1].value
