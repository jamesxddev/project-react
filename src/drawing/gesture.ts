import { type Point, type Stroke } from './board.ts'
import { type Tool } from './ink.ts'

export type PointerKind = 'pen' | 'mouse' | 'touch'
export type PointerAction = 'draw' | 'erase' | 'pan' | 'pinch' | 'ignore'

export function pointerKind(pointerType: string): PointerKind {
  if (pointerType === 'pen' || pointerType === 'touch') return pointerType
  return 'mouse'
}

export function deviceHasPen(penSeen: boolean, anyPointerFine: boolean, pointerCoarse: boolean): boolean {
  return penSeen || (anyPointerFine && pointerCoarse)
}

export function storedPressure(kind: PointerKind, pressure: number): number {
  if (kind !== 'pen' || !Number.isFinite(pressure)) return 0.5
  return Math.min(1, Math.max(0, pressure))
}

export function pointerAction(input: {
  tool: Tool
  pointerType: PointerKind
  penDown: boolean
  hasPen: boolean
  activeStroke: boolean
  draftMoved: boolean
  touchCount: number
}): PointerAction {
  if (input.pointerType === 'touch' && input.penDown) return 'ignore'
  if (input.pointerType === 'touch' && input.activeStroke && input.draftMoved) return 'ignore'
  if (input.pointerType === 'touch' && input.touchCount >= 2 && !input.draftMoved) return 'pinch'
  if (input.pointerType === 'touch' && input.hasPen) return 'pan'
  if (input.tool === 'hand') return 'pan'
  if (input.tool === 'eraser') return 'erase'
  return 'draw'
}

export function startDraft(id: string, color: string, width: number, point: Point): Stroke {
  return { id, color, width, points: [{ ...point }] }
}

export function extendDraft(draft: Stroke, point: Point): Stroke {
  return { ...draft, points: [...draft.points, { ...point }] }
}

export function isTypingTarget(target: { tagName?: string; isContentEditable?: boolean } | null): boolean {
  if (!target) return false
  if (target.isContentEditable) return true
  const tag = target.tagName?.toUpperCase()
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
}

export function zoomDirection(key: string): 1 | -1 | null {
  if (key === '+' || key === '=') return 1
  if (key === '-' || key === '_') return -1
  return null
}
