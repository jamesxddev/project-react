import { type Stroke } from './board.ts'

export const DRAWING_BOARD_KEY = 'drawing-board'

export type BoardDocument = {
  strokes: Stroke[]
}

export type BoardStorage = {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
}

export function emptyDocument(): BoardDocument {
  return { strokes: [] }
}

function isPoint(value: unknown): value is Stroke['points'][number] {
  if (!value || typeof value !== 'object') return false
  const point = value as Stroke['points'][number]
  return (
    Number.isFinite(point.x) &&
    Number.isFinite(point.y) &&
    Number.isFinite(point.pressure) &&
    point.pressure >= 0 &&
    point.pressure <= 1
  )
}

function isStroke(value: unknown): value is Stroke {
  if (!value || typeof value !== 'object') return false
  const stroke = value as Stroke
  return (
    typeof stroke.id === 'string' &&
    stroke.id.length > 0 &&
    typeof stroke.color === 'string' &&
    stroke.color.length > 0 &&
    Number.isFinite(stroke.width) &&
    Array.isArray(stroke.points) &&
    stroke.points.every(isPoint)
  )
}

export function parseBoard(raw: string | null): BoardDocument {
  if (!raw) return emptyDocument()
  try {
    const value = JSON.parse(raw) as unknown
    if (!value || typeof value !== 'object' || !Array.isArray((value as BoardDocument).strokes)) {
      return emptyDocument()
    }
    const strokes = (value as BoardDocument).strokes
    if (!strokes.every(isStroke)) return emptyDocument()
    return {
      strokes: strokes.map((stroke) => ({
        id: stroke.id,
        color: stroke.color,
        width: stroke.width,
        points: stroke.points.map((point) => ({ x: point.x, y: point.y, pressure: point.pressure })),
      })),
    }
  } catch {
    return emptyDocument()
  }
}

export function loadBoard(storage: BoardStorage): BoardDocument {
  return parseBoard(storage.getItem(DRAWING_BOARD_KEY))
}

export function saveBoard(storage: BoardStorage, document: BoardDocument): void {
  storage.setItem(DRAWING_BOARD_KEY, JSON.stringify({ strokes: document.strokes }))
}
