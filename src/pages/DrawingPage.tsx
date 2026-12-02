import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { Eraser, Hand, Pencil, Redo2, RotateCcw, Trash2, Undo2, ZoomIn, ZoomOut } from 'lucide-react'
import {
  addStroke,
  applyClearChoice,
  boardFromStrokes,
  canRedo,
  canUndo,
  eraseStrokes,
  redo,
  strokesHitAt,
  undo,
  type BoardState,
  type Stroke,
} from '../drawing/board.ts'
import {
  defaultCamera,
  MAX_ZOOM,
  MIN_ZOOM,
  panBy,
  screenToBoard,
  zoomAbout,
  zoomIn,
  zoomOut,
  ZOOM_FACTOR,
  type Camera,
  type ScreenPoint,
  type ViewSize,
} from '../drawing/camera.ts'
import {
  deviceHasPen,
  extendDraft,
  isTypingTarget,
  pointerAction,
  pointerKind,
  startDraft,
  storedPressure,
  zoomDirection,
  type PointerAction,
} from '../drawing/gesture.ts'
import { DEFAULT_INK, DEFAULT_WIDTH, INKS, WIDTHS, type Tool } from '../drawing/ink.ts'
import { paintBoard } from '../drawing/paint.ts'
import { loadBoard, saveBoard, type BoardStorage } from '../drawing/storage.ts'

export type DrawingPageProps = {
  storage?: BoardStorage
  initialCamera?: Camera
  initialConfirming?: boolean
  penDevice?: { anyPointerFine: boolean; pointerCoarse: boolean }
  createId?: () => string
}

type Live = {
  pointerId: number | null
  mode: PointerAction | null
  last: ScreenPoint | null
  erased: string[]
  penIds: Set<number>
  touches: Map<number, ScreenPoint>
  pinch: { base: Camera; startDistance: number; mid: ScreenPoint } | null
  draftMoved: boolean
}

function browserStorage(): BoardStorage {
  return {
    getItem: (key) => {
      try {
        return localStorage.getItem(key)
      } catch {
        return null
      }
    },
    setItem: (key, value) => {
      try {
        localStorage.setItem(key, value)
      } catch {
        /* The page still draws when storage is blocked. */
      }
    },
  }
}

function viewSize(canvas: HTMLCanvasElement): ViewSize {
  const rect = canvas.getBoundingClientRect()
  return { width: Math.max(rect.width, 1), height: Math.max(rect.height, 1) }
}

function screenPoint(canvas: HTMLCanvasElement, clientX: number, clientY: number): ScreenPoint {
  const rect = canvas.getBoundingClientRect()
  return { x: clientX - rect.left, y: clientY - rect.top }
}

export function DrawingPage({
  storage = browserStorage(),
  initialCamera = defaultCamera(),
  initialConfirming = false,
  penDevice,
  createId = () => crypto.randomUUID(),
}: DrawingPageProps) {
  const [board, setBoard] = useState<BoardState>(() => boardFromStrokes(loadBoard(storage).strokes))
  const [camera, setCamera] = useState<Camera>(initialCamera)
  const [tool, setTool] = useState<Tool>('pen')
  const [color, setColor] = useState<string>(DEFAULT_INK)
  const [width, setWidth] = useState<number>(DEFAULT_WIDTH)
  const [draft, setDraft] = useState<Stroke | null>(null)
  const [erasedIds, setErasedIds] = useState<string[]>([])
  const [confirming, setConfirming] = useState(initialConfirming)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const boardRef = useRef(board)
  const cameraRef = useRef(camera)
  const toolRef = useRef(tool)
  const colorRef = useRef(color)
  const widthRef = useRef(width)
  const draftRef = useRef(draft)
  const storageRef = useRef(storage)
  const penDeviceRef = useRef(penDevice)
  const penSeenRef = useRef(false)
  const liveRef = useRef<Live>({
    pointerId: null,
    mode: null,
    last: null,
    erased: [],
    penIds: new Set(),
    touches: new Map(),
    pinch: null,
    draftMoved: false,
  })

  boardRef.current = board
  cameraRef.current = camera
  toolRef.current = tool
  colorRef.current = color
  widthRef.current = width
  draftRef.current = draft
  storageRef.current = storage
  penDeviceRef.current = penDevice

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const strokes = board.strokes.filter((stroke) => !erasedIds.includes(stroke.id))
    const draw = () => {
      const size = viewSize(canvas)
      const dpr = window.devicePixelRatio || 1
      canvas.width = Math.floor(size.width * dpr)
      canvas.height = Math.floor(size.height * dpr)
      const context = canvas.getContext('2d')
      if (!context) return
      paintBoard(context, strokes, draft, camera, size, dpr)
    }
    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [board.strokes, erasedIds, draft, camera])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target
      const typing =
        target instanceof Element
          ? isTypingTarget({
              tagName: target.tagName,
              isContentEditable: target instanceof HTMLElement ? target.isContentEditable : false,
            })
          : false
      if (typing) return
      const direction = zoomDirection(event.key)
      if (!direction) return
      event.preventDefault()
      setCamera((current) => (direction > 0 ? zoomIn(current) : zoomOut(current)))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const pointer = screenPoint(canvas, event.clientX, event.clientY)
      const factor = event.deltaY < 0 ? ZOOM_FACTOR : 1 / ZOOM_FACTOR
      setCamera((current) => zoomAbout(current, factor, pointer, viewSize(canvas)))
    }
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', onWheel)
  }, [])

  function persist(next: BoardState) {
    boardRef.current = next
    setBoard(next)
    saveBoard(storageRef.current, { strokes: next.strokes })
  }

  function hasPenNow(): boolean {
    const device = penDeviceRef.current
    if (device) return deviceHasPen(penSeenRef.current, device.anyPointerFine, device.pointerCoarse)
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return deviceHasPen(penSeenRef.current, false, false)
    }
    return deviceHasPen(
      penSeenRef.current,
      window.matchMedia('(any-pointer: fine)').matches,
      window.matchMedia('(pointer: coarse)').matches,
    )
  }

  function updatePinch(canvas: HTMLCanvasElement) {
    const live = liveRef.current
    const pinch = live.pinch
    const points = [...live.touches.values()]
    if (!pinch || points.length < 2) return
    const mid = { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 }
    const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) || 1
    setCamera(zoomAbout(pinch.base, distance / pinch.startDistance, mid, viewSize(canvas)))
  }

  function beginPinch(canvas: HTMLCanvasElement) {
    const live = liveRef.current
    const points = [...live.touches.values()]
    if (points.length < 2) return
    setDraft(null)
    draftRef.current = null
    live.draftMoved = false
    live.pointerId = null
    live.mode = 'pinch'
    const mid = { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 }
    const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) || 1
    live.pinch = { base: cameraRef.current, startDistance: distance, mid }
    updatePinch(canvas)
  }

  function finishGesture(commit: boolean) {
    const live = liveRef.current
    if (live.mode === 'draw' && commit && draftRef.current && draftRef.current.points.length > 0) {
      persist(addStroke(boardRef.current, draftRef.current))
    }
    if (live.mode === 'erase' && commit && live.erased.length > 0) {
      persist(eraseStrokes(boardRef.current, live.erased))
    }
    setDraft(null)
    draftRef.current = null
    setErasedIds([])
    live.pointerId = null
    live.mode = null
    live.last = null
    live.erased = []
    live.pinch = null
    live.draftMoved = false
  }

  function onPointerDown(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const canvas = event.currentTarget
    canvas.setPointerCapture(event.pointerId)
    event.preventDefault()
    const kind = pointerKind(event.pointerType)
    const live = liveRef.current
    const point = screenPoint(canvas, event.clientX, event.clientY)
    if (kind === 'pen') {
      penSeenRef.current = true
      live.penIds.add(event.pointerId)
      if (live.mode === 'pan' || live.mode === 'pinch') {
        live.pointerId = null
        live.mode = null
        live.last = null
        live.pinch = null
      }
    }
    if (kind === 'touch') live.touches.set(event.pointerId, point)
    const action = pointerAction({
      tool: toolRef.current,
      pointerType: kind,
      penDown: kind === 'touch' ? live.penIds.size > 0 : false,
      hasPen: hasPenNow(),
      activeStroke: live.mode === 'draw' || live.mode === 'erase',
      draftMoved: live.draftMoved,
      touchCount: live.touches.size,
    })
    if (action === 'ignore') {
      if (kind === 'touch') live.touches.delete(event.pointerId)
      return
    }
    if (action === 'pinch') {
      beginPinch(canvas)
      return
    }
    if (live.pointerId != null && event.pointerId !== live.pointerId) return
    live.pointerId = event.pointerId
    live.mode = action
    live.last = point
    if (action === 'draw') {
      const boardPoint = screenToBoard(cameraRef.current, point, viewSize(canvas))
      const next = startDraft(createId(), colorRef.current, widthRef.current, {
        ...boardPoint,
        pressure: storedPressure(kind, event.pressure),
      })
      draftRef.current = next
      setDraft(next)
    }
    if (action === 'erase') collectErase(canvas, point)
  }

  function collectErase(canvas: HTMLCanvasElement, point: ScreenPoint) {
    const live = liveRef.current
    const boardPoint = screenToBoard(cameraRef.current, point, viewSize(canvas))
    const hits = strokesHitAt(
      boardRef.current.strokes.filter((stroke) => !live.erased.includes(stroke.id)),
      { ...boardPoint, pressure: 0.5 },
    )
    if (hits.length === 0) return
    live.erased = [...live.erased, ...hits]
    setErasedIds(live.erased)
  }

  function onPointerMove(event: ReactPointerEvent<HTMLCanvasElement>) {
    const canvas = event.currentTarget
    const kind = pointerKind(event.pointerType)
    const live = liveRef.current
    const point = screenPoint(canvas, event.clientX, event.clientY)
    if (kind === 'touch') {
      if (live.penIds.size > 0) return
      live.touches.set(event.pointerId, point)
      if (live.mode === 'pinch' || live.touches.size >= 2) {
        if (live.mode !== 'pinch') beginPinch(canvas)
        else updatePinch(canvas)
        return
      }
    }
    if (event.pointerId !== live.pointerId) return
    if (live.mode === 'pan' && live.last) {
      setCamera((current) => panBy(current, point.x - live.last!.x, point.y - live.last!.y))
      live.last = point
      return
    }
    if (live.mode === 'draw' && draftRef.current) {
      live.draftMoved = true
      const boardPoint = screenToBoard(cameraRef.current, point, viewSize(canvas))
      const next = extendDraft(draftRef.current, {
        ...boardPoint,
        pressure: storedPressure(kind, event.pressure),
      })
      draftRef.current = next
      setDraft(next)
    }
    if (live.mode === 'erase') collectErase(canvas, point)
  }

  function onPointerUp(event: ReactPointerEvent<HTMLCanvasElement>) {
    const kind = pointerKind(event.pointerType)
    const live = liveRef.current
    if (kind === 'pen') live.penIds.delete(event.pointerId)
    if (kind === 'touch') live.touches.delete(event.pointerId)
    if (live.mode === 'pinch') {
      if (live.touches.size < 2) {
        live.mode = null
        live.pinch = null
      }
      return
    }
    if (event.pointerId !== live.pointerId) return
    finishGesture(true)
  }

  function chooseClear(choice: 'cancel' | 'confirm') {
    setConfirming(false)
    if (choice === 'cancel') return
    persist(applyClearChoice(boardRef.current, 'confirm'))
  }

  function history(direction: 'undo' | 'redo') {
    persist(direction === 'undo' ? undo(boardRef.current) : redo(boardRef.current))
  }

  return (
    <div className="drawing-page" data-zoom={camera.zoom} data-strokes={board.strokes.length}>
      <div className="drawing-toolbar" role="toolbar" aria-label="Drawing tools">
        <button type="button" className="icon-button" aria-label="Pen" aria-pressed={tool === 'pen'} onClick={() => setTool('pen')}>
          <Pencil aria-hidden="true" />
        </button>
        <button
          type="button"
          className="icon-button"
          aria-label="Eraser"
          aria-pressed={tool === 'eraser'}
          onClick={() => setTool('eraser')}
        >
          <Eraser aria-hidden="true" />
        </button>
        <button type="button" className="icon-button" aria-label="Hand" aria-pressed={tool === 'hand'} onClick={() => setTool('hand')}>
          <Hand aria-hidden="true" />
        </button>
        <span className="drawing-swatches" role="group" aria-label="Ink color">
          {INKS.map((ink) => (
            <button
              key={ink.value}
              type="button"
              className="drawing-swatch"
              aria-label={ink.name}
              aria-pressed={color === ink.value}
              style={{ background: ink.value }}
              onClick={() => setColor(ink.value)}
            />
          ))}
        </span>
        <span className="drawing-widths" role="group" aria-label="Stroke width">
          {WIDTHS.map((item) => (
            <button
              key={item.name}
              type="button"
              className="icon-button drawing-width"
              aria-label={item.name}
              aria-pressed={width === item.value}
              onClick={() => setWidth(item.value)}
            >
              <span style={{ height: item.value }} />
            </button>
          ))}
        </span>
        <button type="button" className="icon-button" aria-label="Undo" disabled={!canUndo(board)} onClick={() => history('undo')}>
          <Undo2 aria-hidden="true" />
        </button>
        <button type="button" className="icon-button" aria-label="Redo" disabled={!canRedo(board)} onClick={() => history('redo')}>
          <Redo2 aria-hidden="true" />
        </button>
        {confirming ? (
          <span className="drawing-confirm" role="group" aria-label="Clear the board?">
            <span>Clear the board?</span>
            <button type="button" onClick={() => chooseClear('confirm')}>
              Clear
            </button>
            <button type="button" onClick={() => chooseClear('cancel')}>
              Cancel
            </button>
          </span>
        ) : (
          <button type="button" className="icon-button" aria-label="Clear" onClick={() => setConfirming(true)}>
            <Trash2 aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          className="icon-button"
          aria-label="Zoom in"
          disabled={camera.zoom >= MAX_ZOOM}
          onClick={() => setCamera((current) => zoomIn(current))}
        >
          <ZoomIn aria-hidden="true" />
        </button>
        <button
          type="button"
          className="icon-button"
          aria-label="Zoom out"
          disabled={camera.zoom <= MIN_ZOOM}
          onClick={() => setCamera((current) => zoomOut(current))}
        >
          <ZoomOut aria-hidden="true" />
        </button>
        <button type="button" className="icon-button" aria-label="Reset view" onClick={() => setCamera(defaultCamera())}>
          <RotateCcw aria-hidden="true" />
        </button>
      </div>
      <div className="drawing-board">
        <canvas
          ref={canvasRef}
          aria-label="Drawing board"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onContextMenu={(event) => event.preventDefault()}
        />
      </div>
    </div>
  )
}
