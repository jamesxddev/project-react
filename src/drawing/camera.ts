export const MIN_ZOOM = 0.25
export const MAX_ZOOM = 4
export const ZOOM_FACTOR = 1.25

export type Camera = {
  x: number
  y: number
  zoom: number
}

export type ScreenPoint = {
  x: number
  y: number
}

export type ViewSize = {
  width: number
  height: number
}

export function defaultCamera(): Camera {
  return { x: 0, y: 0, zoom: 1 }
}

export function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom))
}

export function screenToBoard(camera: Camera, screen: ScreenPoint, size: ViewSize): ScreenPoint {
  return {
    x: camera.x + (screen.x - size.width / 2) / camera.zoom,
    y: camera.y + (screen.y - size.height / 2) / camera.zoom,
  }
}

export function boardToScreen(camera: Camera, board: ScreenPoint, size: ViewSize): ScreenPoint {
  return {
    x: size.width / 2 + (board.x - camera.x) * camera.zoom,
    y: size.height / 2 + (board.y - camera.y) * camera.zoom,
  }
}

export function panBy(camera: Camera, screenDx: number, screenDy: number): Camera {
  return {
    ...camera,
    x: camera.x - screenDx / camera.zoom,
    y: camera.y - screenDy / camera.zoom,
  }
}

export function zoomBy(camera: Camera, factor: number): Camera {
  return { ...camera, zoom: clampZoom(camera.zoom * factor) }
}

export function zoomIn(camera: Camera): Camera {
  return zoomBy(camera, ZOOM_FACTOR)
}

export function zoomOut(camera: Camera): Camera {
  return zoomBy(camera, 1 / ZOOM_FACTOR)
}

export function zoomAbout(camera: Camera, factor: number, pointer: ScreenPoint, size: ViewSize): Camera {
  const board = screenToBoard(camera, pointer, size)
  const zoom = clampZoom(camera.zoom * factor)
  return {
    zoom,
    x: board.x - (pointer.x - size.width / 2) / zoom,
    y: board.y - (pointer.y - size.height / 2) / zoom,
  }
}

export function resetCamera(): Camera {
  return defaultCamera()
}
