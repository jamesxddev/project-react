import { boardToScreen, type Camera, type ViewSize } from './camera.ts'
import { pointThickness, type Stroke } from './board.ts'

export function paintBoard(
  ctx: CanvasRenderingContext2D,
  strokes: readonly Stroke[],
  draft: Stroke | null,
  camera: Camera,
  size: ViewSize,
  dpr: number,
): void {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, size.width, size.height)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const stroke of strokes) drawStroke(ctx, stroke, camera, size)
  if (draft) drawStroke(ctx, draft, camera, size)
}

function drawStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  camera: Camera,
  size: ViewSize,
): void {
  if (stroke.points.length === 0) return
  ctx.strokeStyle = stroke.color
  ctx.fillStyle = stroke.color
  if (stroke.points.length === 1) {
    const point = boardToScreen(camera, stroke.points[0], size)
    const radius = Math.max((pointThickness(stroke, 0) * camera.zoom) / 2, 0.5)
    ctx.beginPath()
    ctx.arc(point.x, point.y, radius, 0, Math.PI * 2)
    ctx.fill()
    return
  }
  for (let index = 1; index < stroke.points.length; index += 1) {
    const from = boardToScreen(camera, stroke.points[index - 1], size)
    const to = boardToScreen(camera, stroke.points[index], size)
    const width = ((pointThickness(stroke, index - 1) + pointThickness(stroke, index)) / 2) * camera.zoom
    ctx.lineWidth = Math.max(width, 0.5)
    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(to.x, to.y)
    ctx.stroke()
  }
}
