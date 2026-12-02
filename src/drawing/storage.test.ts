import { describe, expect, it } from 'vitest'
import { DRAWING_BOARD_KEY, loadBoard, parseBoard, saveBoard, type BoardStorage } from './storage.ts'

function memory(): BoardStorage & { raw(): string | null } {
  let value: string | null = null
  return {
    getItem: (key) => (key === DRAWING_BOARD_KEY ? value : null),
    setItem: (key, next) => {
      if (key === DRAWING_BOARD_KEY) value = next
    },
    raw: () => value,
  }
}

describe('drawing storage', () => {
  it('round-trips a stroke and rejects pressure outside 0 to 1', () => {
    const store = memory()
    saveBoard(store, {
      strokes: [
        {
          id: 'stroke-id',
          color: '#111111',
          width: 4,
          points: [{ x: 12, y: 40, pressure: 0.6 }],
        },
      ],
    })
    expect(loadBoard(store)).toEqual({
      strokes: [
        {
          id: 'stroke-id',
          color: '#111111',
          width: 4,
          points: [{ x: 12, y: 40, pressure: 0.6 }],
        },
      ],
    })
    expect(JSON.parse(store.raw() ?? '{}')).not.toHaveProperty('camera')
    expect(JSON.parse(store.raw() ?? '{}')).not.toHaveProperty('past')
    expect(parseBoard(JSON.stringify({ strokes: [{ id: 'a', color: '#111111', width: 4, points: [{ x: 0, y: 0, pressure: 1.2 }] }] })).strokes).toEqual([])
    expect(parseBoard(null).strokes).toEqual([])
    expect(parseBoard('{').strokes).toEqual([])
    expect(parseBoard(JSON.stringify({ zoom: 2 })).strokes).toEqual([])
  })
})
