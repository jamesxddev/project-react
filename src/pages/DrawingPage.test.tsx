import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { addStroke, applyClearChoice, emptyBoard, eraseStrokes, undo } from '../drawing/board.ts'
import { defaultCamera, MAX_ZOOM, MIN_ZOOM, zoomAbout, zoomIn } from '../drawing/camera.ts'
import {
  deviceHasPen,
  extendDraft,
  isTypingTarget,
  pointerAction,
  startDraft,
  storedPressure,
  zoomDirection,
} from '../drawing/gesture.ts'
import { DRAWING_BOARD_KEY, saveBoard, type BoardStorage } from '../drawing/storage.ts'
import pageSource from './DrawingPage.tsx?raw'
import { DrawingPage } from './DrawingPage.tsx'

function memory(initial: string | null = null): BoardStorage {
  let value = initial
  return {
    getItem: (key) => (key === DRAWING_BOARD_KEY ? value : null),
    setItem: (key, next) => {
      if (key === DRAWING_BOARD_KEY) value = next
    },
  }
}

const stroke = {
  id: 'stroke-id',
  color: '#111111',
  width: 4,
  points: [{ x: 12, y: 40, pressure: 0.6 }],
}

describe('DrawingPage', () => {
  it('opens on pen, black, and medium above a paper board', () => {
    const html = renderToStaticMarkup(<DrawingPage storage={memory()} />)
    const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8')
    const toolbar = html.indexOf('aria-label="Drawing tools"')
    const board = html.indexOf('aria-label="Drawing board"')
    const names = ['Pen', 'Eraser', 'Hand', 'Black', 'Red', 'Orange', 'Green', 'Blue', 'Purple', 'Thin', 'Medium', 'Thick', 'Undo', 'Redo', 'Clear', 'Zoom in', 'Zoom out', 'Reset view']

    expect(toolbar).toBeGreaterThan(-1)
    expect(toolbar).toBeLessThan(board)
    for (const name of names) expect(html).toContain(`aria-label="${name}"`)
    expect(html).toContain('aria-label="Pen" aria-pressed="true"')
    expect(html).toContain('aria-label="Black" aria-pressed="true"')
    expect(html).toContain('aria-label="Medium" aria-pressed="true"')
    expect(html).toContain('aria-label="Undo" disabled=""')
    expect(html).toContain('data-zoom="1"')
    expect(html).toContain('data-strokes="0"')
    expect(css).toContain('--drawing-paper: #f4f0e6')
    expect(css.indexOf('--drawing-paper: #f4f0e6')).not.toBe(css.lastIndexOf('--drawing-paper: #f4f0e6'))
    expect(css).toContain('touch-action: none')
    expect(css).toContain('flex-wrap: wrap')
    expect(css).toContain('overflow-x: auto')
  })

  it('shows a pen path before release and ignores a second pointer', () => {
    const draft = extendDraft(startDraft('id', '#111111', 4, { x: 1, y: 2, pressure: 0.5 }), {
      x: 8,
      y: 9,
      pressure: 0.5,
    })
    expect(draft.points).toHaveLength(2)
    expect(addStroke(emptyBoard(), draft).strokes).toHaveLength(1)
    expect(
      pointerAction({
        tool: 'pen',
        pointerType: 'touch',
        penDown: false,
        hasPen: false,
        activeStroke: true,
        draftMoved: true,
        touchCount: 2,
      }),
    ).toBe('ignore')
    expect(extendDraft(draft, { x: -20, y: 40, pressure: 0.5 }).points).toHaveLength(3)
    expect(pageSource).toContain('setPointerCapture')
    expect(pageSource).toContain('devicePixelRatio')
  })

  it('splits pen, mouse, and touch, and erases in one step', () => {
    const base = {
      penDown: false,
      activeStroke: false,
      draftMoved: false,
      touchCount: 1,
    }
    expect(pointerAction({ ...base, tool: 'pen', pointerType: 'pen', hasPen: true })).toBe('draw')
    expect(pointerAction({ ...base, tool: 'eraser', pointerType: 'pen', hasPen: true })).toBe('erase')
    expect(pointerAction({ ...base, tool: 'hand', pointerType: 'mouse', hasPen: false })).toBe('pan')
    expect(pointerAction({ ...base, tool: 'pen', pointerType: 'mouse', hasPen: false })).toBe('draw')
    expect(pointerAction({ ...base, tool: 'eraser', pointerType: 'mouse', hasPen: false })).toBe('erase')
    expect(pointerAction({ ...base, tool: 'pen', pointerType: 'touch', hasPen: false })).toBe('draw')
    expect(pointerAction({ ...base, tool: 'hand', pointerType: 'touch', hasPen: false })).toBe('pan')
    expect(deviceHasPen(false, true, true)).toBe(true)
    expect(deviceHasPen(true, false, false)).toBe(true)
    expect(pointerAction({ ...base, tool: 'pen', pointerType: 'touch', hasPen: true })).toBe('pan')
    expect(pointerAction({ ...base, tool: 'eraser', pointerType: 'touch', hasPen: true, touchCount: 2 })).toBe('pinch')
    expect(pointerAction({ ...base, tool: 'pen', pointerType: 'touch', hasPen: true, penDown: true })).toBe('ignore')
    expect(storedPressure('mouse', 0.9)).toBe(0.5)
    expect(storedPressure('pen', 0.6)).toBe(0.6)
    expect(zoomAbout(defaultCamera(), 1.25, { x: 10, y: 10 }, { width: 100, height: 80 }).zoom).toBeGreaterThan(1)

    const drawn = addStroke(emptyBoard(), {
      id: 'a',
      color: '#111111',
      width: 4,
      points: [
        { x: 0, y: 0, pressure: 0.5 },
        { x: 10, y: 0, pressure: 0.5 },
      ],
    })
    const withSecond = addStroke(drawn, {
      id: 'b',
      color: '#111111',
      width: 4,
      points: [
        { x: 0, y: 0, pressure: 0.5 },
        { x: 10, y: 0, pressure: 0.5 },
      ],
    })
    const erased = eraseStrokes(withSecond, ['a', 'b'])
    expect(erased.past).toHaveLength(withSecond.past.length + 1)
    expect(erased.strokes).toEqual([])
  })

  it('disables zoom at the limits and ignores typing keys', () => {
    const near = renderToStaticMarkup(
      <DrawingPage storage={memory()} initialCamera={{ x: 0, y: 0, zoom: MAX_ZOOM }} />,
    )
    const far = renderToStaticMarkup(
      <DrawingPage storage={memory()} initialCamera={{ x: 0, y: 0, zoom: MIN_ZOOM }} />,
    )
    expect(near).toContain('aria-label="Zoom in" disabled=""')
    expect(far).toContain('aria-label="Zoom out" disabled=""')
    expect(zoomIn({ x: 2, y: 3, zoom: MAX_ZOOM })).toMatchObject({ x: 2, y: 3, zoom: MAX_ZOOM })
    expect(isTypingTarget({ tagName: 'INPUT' })).toBe(true)
    expect(isTypingTarget({ tagName: 'TEXTAREA' })).toBe(true)
    expect(isTypingTarget({ tagName: 'SELECT' })).toBe(true)
    expect(isTypingTarget({ isContentEditable: true })).toBe(true)
    expect(isTypingTarget({ tagName: 'BUTTON' })).toBe(false)
    expect(zoomDirection('+')).toBe(1)
    expect(zoomDirection('=')).toBe(1)
    expect(zoomDirection('-')).toBe(-1)
    expect(zoomDirection('_')).toBe(-1)
    expect(pageSource).toContain('isTypingTarget')
    expect(pageSource).toContain('setCamera(defaultCamera())')
  })

  it('loads strokes without history and confirms clear', () => {
    const store = memory()
    saveBoard(store, { strokes: [stroke] })
    const html = renderToStaticMarkup(<DrawingPage storage={store} />)
    expect(html).toContain('data-strokes="1"')
    expect(html).toContain('data-zoom="1"')
    expect(html).toContain('aria-label="Undo" disabled=""')
    expect(html).toContain('aria-label="Redo" disabled=""')

    const invalid = renderToStaticMarkup(<DrawingPage storage={memory('{nope')} />)
    expect(invalid).toContain('data-strokes="0"')

    const asking = renderToStaticMarkup(<DrawingPage storage={store} initialConfirming />)
    expect(asking).toContain('Clear the board?')
    expect(asking).toContain('>Cancel<')
    const loaded = { strokes: [stroke], past: [], future: [] }
    expect(applyClearChoice(loaded, 'cancel').strokes).toEqual([stroke])
    expect(undo(applyClearChoice(loaded, 'confirm')).strokes).toEqual([stroke])
  })
})
