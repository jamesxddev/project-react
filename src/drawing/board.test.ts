import { describe, expect, it } from 'vitest'
import {
  addStroke,
  applyClearChoice,
  boardFromStrokes,
  canRedo,
  canUndo,
  clearBoard,
  emptyBoard,
  eraseStrokes,
  pointThickness,
  redo,
  strokesHitAt,
  thickness,
  undo,
  type Stroke,
} from './board.ts'

const mediumBlack: Stroke = {
  id: 'stroke-1',
  color: '#111111',
  width: 4,
  points: [
    { x: 0, y: 0, pressure: 0.5 },
    { x: 10, y: 0, pressure: 0.5 },
  ],
}

describe('drawing board', () => {
  it('keeps a committed stroke color and width when the input later changes', () => {
    const input: Stroke = {
      id: 'stroke-1',
      color: '#111111',
      width: 4,
      points: [{ x: 1, y: 2, pressure: 0.5 }],
    }
    const next = addStroke(emptyBoard(), input)
    input.color = '#d92d20'
    input.width = 8
    input.points[0].pressure = 1

    expect(next.strokes[0]).toEqual({
      id: 'stroke-1',
      color: '#111111',
      width: 4,
      points: [{ x: 1, y: 2, pressure: 0.5 }],
    })
  })

  it('thickens with pressure inside the chosen width and draws even 0.5 strokes at that width', () => {
    expect(thickness(4, 0.8)).toBeGreaterThan(thickness(4, 0.2))
    expect(thickness(4, 2)).toBe(4)
    expect(thickness(4, -1)).toBe(0)

    const varied: Stroke = {
      id: 'pen',
      color: '#111111',
      width: 4,
      points: [
        { x: 0, y: 0, pressure: 0.25 },
        { x: 4, y: 0, pressure: 0.8 },
      ],
    }
    expect(pointThickness(varied, 1)).toBeGreaterThan(pointThickness(varied, 0))
    expect(pointThickness(varied, 1)).toBeLessThanOrEqual(4)
    expect(pointThickness(mediumBlack, 0)).toBe(4)
    expect(pointThickness(mediumBlack, 1)).toBe(4)
  })

  it('removes a whole stroke inside the hit slop and leaves a farther point', () => {
    const near = strokesHitAt([mediumBlack], { x: 5, y: 3, pressure: 0.5 })
    const far = strokesHitAt([mediumBlack], { x: 5, y: 9, pressure: 0.5 })
    expect(near).toEqual(['stroke-1'])
    expect(far).toEqual([])
  })

  it('undoes and redoes one add, one erase, and one clear', () => {
    const added = addStroke(emptyBoard(), mediumBlack)
    expect(undo(added).strokes).toEqual([])
    expect(redo(undo(added)).strokes).toEqual(added.strokes)
    expect(redo(added)).toBe(added)

    const other: Stroke = { ...mediumBlack, id: 'stroke-2', points: [{ x: 30, y: 30, pressure: 0.5 }] }
    const both = addStroke(added, other)
    const erased = eraseStrokes(both, ['stroke-1', 'stroke-2'])
    expect(erased.strokes).toEqual([])
    expect(erased.past).toHaveLength(both.past.length + 1)
    expect(undo(erased).strokes.map((stroke) => stroke.id)).toEqual(['stroke-1', 'stroke-2'])

    const cleared = clearBoard(both)
    expect(cleared.strokes).toEqual([])
    expect(undo(cleared).strokes).toHaveLength(2)
    expect(redo(undo(cleared)).strokes).toEqual([])
  })

  it('leaves empty history stacks disabled and repeats the same action', () => {
    expect(canUndo(emptyBoard())).toBe(false)
    expect(canRedo(emptyBoard())).toBe(false)
    const once = addStroke(emptyBoard(), mediumBlack)
    const twice = addStroke(emptyBoard(), mediumBlack)
    expect(once.strokes).toEqual(twice.strokes)
    expect(eraseStrokes(once, ['stroke-1']).strokes).toEqual(eraseStrokes(twice, ['stroke-1']).strokes)

    const restored = boardFromStrokes(once.strokes)
    expect(canUndo(restored)).toBe(false)
    expect(canRedo(restored)).toBe(false)
    expect(applyClearChoice(once, 'cancel')).toBe(once)
    expect(applyClearChoice(once, 'confirm').strokes).toEqual([])
    expect(undo(applyClearChoice(once, 'confirm')).strokes).toEqual(once.strokes)
  })
})
