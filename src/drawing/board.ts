export type Point = {
  x: number
  y: number
  pressure: number
}

export type Stroke = {
  id: string
  color: string
  width: number
  points: Point[]
}

export type BoardState = {
  strokes: Stroke[]
  past: Stroke[][]
  future: Stroke[][]
}

export function emptyBoard(): BoardState {
  return { strokes: [], past: [], future: [] }
}

export function boardFromStrokes(strokes: Stroke[]): BoardState {
  return { strokes, past: [], future: [] }
}

export function thickness(width: number, pressure: number): number {
  const clamped = Math.min(1, Math.max(0, pressure))
  return width * clamped
}

export function drawsEvenly(stroke: Stroke): boolean {
  return stroke.points.length > 0 && stroke.points.every((point) => point.pressure === 0.5)
}

export function pointThickness(stroke: Stroke, index: number): number {
  if (drawsEvenly(stroke)) return stroke.width
  return thickness(stroke.width, stroke.points[index]?.pressure ?? 0)
}

function copyStroke(stroke: Stroke): Stroke {
  return {
    id: stroke.id,
    color: stroke.color,
    width: stroke.width,
    points: stroke.points.map((point) => ({ x: point.x, y: point.y, pressure: point.pressure })),
  }
}

function commit(state: BoardState, strokes: Stroke[]): BoardState {
  return { strokes, past: [...state.past, state.strokes], future: [] }
}

export function addStroke(state: BoardState, stroke: Stroke): BoardState {
  return commit(state, [...state.strokes, copyStroke(stroke)])
}

export function distanceToSegment(point: Point, start: Point, end: Point): number {
  const dx = end.x - start.x
  const dy = end.y - start.y
  const lengthSquared = dx * dx + dy * dy
  if (lengthSquared === 0) return Math.hypot(point.x - start.x, point.y - start.y)
  const t = Math.min(1, Math.max(0, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared))
  return Math.hypot(point.x - (start.x + t * dx), point.y - (start.y + t * dy))
}

export function strokeHitAt(stroke: Stroke, point: Point): boolean {
  if (stroke.points.length === 0) return false
  const slop = Math.max(stroke.width / 2, 4)
  if (stroke.points.length === 1) {
    const only = stroke.points[0]
    return Math.hypot(point.x - only.x, point.y - only.y) <= slop
  }
  for (let index = 1; index < stroke.points.length; index += 1) {
    if (distanceToSegment(point, stroke.points[index - 1], stroke.points[index]) <= slop) return true
  }
  return false
}

export function strokesHitAt(strokes: Stroke[], point: Point): string[] {
  return strokes.filter((stroke) => strokeHitAt(stroke, point)).map((stroke) => stroke.id)
}

export function eraseStrokes(state: BoardState, ids: readonly string[]): BoardState {
  if (ids.length === 0) return state
  const remove = new Set(ids)
  const strokes = state.strokes.filter((stroke) => !remove.has(stroke.id))
  if (strokes.length === state.strokes.length) return state
  return commit(state, strokes)
}

export function undo(state: BoardState): BoardState {
  if (state.past.length === 0) return state
  const strokes = state.past[state.past.length - 1]
  return {
    strokes,
    past: state.past.slice(0, -1),
    future: [state.strokes, ...state.future],
  }
}

export function redo(state: BoardState): BoardState {
  if (state.future.length === 0) return state
  const [strokes, ...future] = state.future
  return {
    strokes,
    past: [...state.past, state.strokes],
    future,
  }
}

export function clearBoard(state: BoardState): BoardState {
  if (state.strokes.length === 0) return state
  return commit(state, [])
}

export function canUndo(state: BoardState): boolean {
  return state.past.length > 0
}

export function canRedo(state: BoardState): boolean {
  return state.future.length > 0
}

export function applyClearChoice(state: BoardState, choice: 'cancel' | 'confirm'): BoardState {
  if (choice === 'cancel') return state
  return clearBoard(state)
}
