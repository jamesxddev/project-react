import { describe, expect, it } from 'vitest'
import {
  boardToScreen,
  defaultCamera,
  MAX_ZOOM,
  MIN_ZOOM,
  panBy,
  resetCamera,
  screenToBoard,
  zoomAbout,
  zoomIn,
  zoomOut,
  type Camera,
} from './camera.ts'

const size = { width: 200, height: 100 }

function atLimit(start: Camera, step: (camera: Camera) => Camera) {
  let camera = start
  for (let count = 0; count < 20; count += 1) camera = step(camera)
  return camera.zoom
}

describe('drawing camera', () => {
  it('keeps the origin at the center of the default view', () => {
    expect(defaultCamera()).toEqual({ x: 0, y: 0, zoom: 1 })
    expect(screenToBoard(defaultCamera(), { x: 100, y: 50 }, size)).toEqual({ x: 0, y: 0 })
  })

  it('keeps a board point after pan and zoom', () => {
    const point = { x: 12, y: 40 }
    const camera = panBy(zoomIn(defaultCamera()), 30, -12)
    expect(point).toEqual({ x: 12, y: 40 })
    const screen = boardToScreen(camera, point, size)
    const roundTrip = screenToBoard(camera, screen, size)
    expect(roundTrip.x).toBeCloseTo(12)
    expect(roundTrip.y).toBeCloseTo(40)

    const zoomed = zoomAbout(defaultCamera(), 2, { x: 150, y: 20 }, size)
    const underPointer = screenToBoard(zoomed, { x: 150, y: 20 }, size)
    const before = screenToBoard(defaultCamera(), { x: 150, y: 20 }, size)
    expect(underPointer.x).toBeCloseTo(before.x)
    expect(underPointer.y).toBeCloseTo(before.y)
  })

  it('stops at the near and far zoom and reset takes no stroke argument', () => {
    expect(atLimit(defaultCamera(), zoomIn)).toBe(MAX_ZOOM)
    expect(atLimit(defaultCamera(), zoomOut)).toBe(MIN_ZOOM)
    expect(zoomIn({ x: 3, y: 4, zoom: MAX_ZOOM }).zoom).toBe(MAX_ZOOM)
    expect(zoomOut({ x: 3, y: 4, zoom: MIN_ZOOM }).zoom).toBe(MIN_ZOOM)
    expect(resetCamera).toHaveLength(0)
    expect(resetCamera()).toEqual(defaultCamera())
  })
})
