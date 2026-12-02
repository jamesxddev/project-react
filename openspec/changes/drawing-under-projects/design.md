# Design

## Context

Projects is a `NavLink` to `/projects` in `src/shell/Sidebar.tsx`, rendered by `EmptyDestinationPage`. Health and Entertainment are already parent buttons: a chevron rotates from `aria-expanded`, a child route forces the group open, and leaving that route clears the manual open flag. `src/shell/Header.tsx` maps exact paths to titles. `src/App.tsx` renders pages inside `AppShell`. `src/main.tsx` uses `BrowserRouter` with `import.meta.env.BASE_URL`, and the Pages build still copies `index.html` to `dist/404.html`. Icons come from `lucide-react`. Music and the work timer persist through an injectable `getItem` / `setItem` and treat missing or invalid JSON as empty. Vitest is the test runner. See proposal.md for why this page exists, and `specs/projects-menu/spec.md` and `specs/drawing-board/spec.md` for the behavior.

## Goals / Non-Goals

**Goals:**

- Turn Projects into the same kind of parent Health and Entertainment already are, with Drawing as its only child.
- Keep stroke, erase, undo, redo, clear, camera math, and storage parsing in plain functions.
- Draw on one canvas from those strokes, using pointer events so a pencil, a finger, and a mouse do different jobs.
- Persist only the stroke document in `drawing-board`. The camera, the selected tool, and undo history stay in the visit.

**Non-Goals:**

- A drawing library, an SVG node per stroke, or a second board document.
- Persisting zoom, pan, tool, color, width, or undo.
- A new router, icon package, dialog system, or Pages fallback.
- Raster erasing, stroke selection, or smoothing beyond straight segments between samples.

## Decisions

### Projects follows the existing parent pattern

Export `drawingPath` as `/projects/drawing`. `isProjectsRoute` is true only for that path, not for `/projects`. The Projects row becomes a `button.nav-link.nav-group` with `Folder`, `ChevronDown`, and `aria-expanded`. Drawing is a `NavLink` with `Pencil` and `nav-link nav-child`. The existing chevron and child CSS supply the rotation, indent, hover scale, active color, and light and dark treatment.

While the path is `/projects/drawing`, the group stays open the same way Health stays open on its children. Activating Projects only toggles the manual flag and does not navigate, including when the group is forced open. Leaving `/projects/drawing` clears that flag. `/projects` still renders `EmptyDestinationPage`. The header map gains Drawing for `drawingPath`.

A new navigation capability was rejected because `openspec/specs` has nothing to modify. A new chevron style was rejected because `.nav-group[aria-expanded='true'] .nav-chevron` already rotates.

### One canvas, strokes kept as data

`src/pages/DrawingPage.tsx` fills `.shell-body` with a column: a toolbar, then a canvas that takes the remaining space. Ink is canvas 2D. The backing store uses `devicePixelRatio` so strokes stay sharp when the canvas resizes. The page redraws from the stroke list plus the in-progress stroke. It does not keep ink only in the bitmap.

An SVG path per stroke was rejected because variable pressure would still be many elements, and hit testing would not get simpler. A drawing library was rejected because the document is a list of polylines and the app has no other canvas dependency.

The board surface uses a new `--drawing-paper` token set to the same light color (`#f4f0e6`) in both themes. Toolbar and page chrome keep the existing theme tokens. Reusing the theme background was rejected because dark mode would make ink hard to read.

On a narrow viewport the toolbar is `flex-wrap: wrap` with `overflow-x: auto`, so it wraps or scrolls and stays on screen. The canvas keeps `min-height: 0` and `touch-action: none`.

### Camera is a center and a zoom

`src/drawing/camera.ts` holds `{ x, y, zoom }`, where `(x, y)` is the board point at the center of the canvas. The default is `{ x: 0, y: 0, zoom: 1 }`, so the origin is in view. Zoom is clamped to `0.25` and `4`. Zoom in and zoom out multiply or divide by `1.25` and then clamp. Wheel and pinch use the same clamp. Reset restores the default and does not change strokes.

Screen and board convert through the center:

- `board = center + (screen - canvasSize / 2) / zoom`
- `screen = canvasSize / 2 + (board - center) * zoom`

Wheel and pinch zoom about the pointer so that board point stays under the fingers. Button and keyboard zoom keep the current center. Pan adds the screen delta divided by zoom to the center. Stored points are never rewritten when the camera moves.

A persisted camera was rejected because a reload must fit the default view. A zoom range left to the implementer was rejected because the disabled-button rule needs one nearest and one farthest value.

### Pointer events split pen, touch, and mouse

The canvas listens to pointer down, move, up, and cancel, and captures the pointer so a stroke continues after it leaves the canvas. `touch-action: none` and `user-select: none` stop page scroll, text selection, and callouts. The active stroke remembers one pointer id. Any other pointer does not start a stroke.

- A `pen` pointer draws with Pen and erases with Eraser. Hand pans for every pointer type, including pen.
- While any pen pointer is down, touch pointers are ignored, so a finger or palm does not draw or pan.
- A device is treated as having a pen when `(any-pointer: fine)` and `(pointer: coarse)` both match, or after any `pen` event in the visit. On that device, one finger pans and two fingers pinch even when Pen or Eraser is selected, as long as the pencil is up.
- Otherwise a touch follows the tool: Pen and Eraser draw or erase, Hand pans. That is the phone with no pencil.
- A mouse follows the tool. The wheel zooms.

The first `pen` event sets the visit flag so a browser that does not expose `any-pointer: fine` still switches after the pencil is used. Two touches that begin with no stroke in progress become a pinch. A second pointer during an active stroke is ignored rather than turned into a second stroke or a pinch.

Keyboard `+` and `=` zoom in, and `-` and `_` zoom out, while the page is mounted. The listener ignores the event when the target is an input, textarea, select, or contenteditable element. Those extra keys are the unshifted pair on a typical keyboard. The spec's `+` and `−` still zoom.

### Eraser deletes whole strokes in one step

`src/drawing/board.ts` has no React. A stroke is `{ id, color, width, points: { x, y, pressure }[] }`. `strokesHitAt(strokes, point)` returns every stroke whose segment comes within half of that stroke's width, and at least 4 board units, of the point. The eraser gesture collects those ids while the pointer moves and removes them immediately. On release, one history entry covers every stroke that gesture removed. Nothing is rasterized away.

### Pressure is real only for a pen

`thickness(width, pressure)` is `width * clamp(pressure, 0, 1)`. A `pen` pointer stores the reported pressure and draws with that thickness, which cannot exceed the chosen width. Mouse and touch store `0.5` and draw at the chosen width evenly, because the pointer spec reports `0.5` when hardware has no pressure. Using `0.5` itself as the signal was rejected for that reason.

On redraw, a stroke whose every point is `0.5` uses the even width. Any other point uses `thickness`. A pen stroke that is entirely `0.5` therefore looks even, which matches the spec.

### History is visit-only

Board state is `{ strokes, past, future }`. `commit` pushes the current strokes, sets the next strokes, and clears `future`. `addStroke`, `eraseStrokes`, and `clearBoard` commit. `undo` and `redo` move one snapshot. The in-progress stroke is page state and is committed only on pointer up, so a drag is one undo step. An eraser gesture is one undo step. A confirmed clear is one undo step.

`crypto.randomUUID()` creates stroke ids. Color and width are copied onto the stroke at commit time. Later toolbar changes do not rewrite old strokes.

Clear opens an inline confirmation in the toolbar ("Clear the board?" with Clear and Cancel). Cancel leaves state untouched. `window.confirm` was rejected because it is harder to test and fights a pencil already on the page.

Ink values are fixed: black `#111111`, red `#d92d20`, orange `#e07a12`, green `#17803d`, blue `#1d4ed8`, purple `#7c3aed`. Widths are thin `2`, medium `4`, thick `8`. The page opens with Pen, black, and medium. Tool, color, and width buttons are icon or swatch buttons with accessible names and `aria-pressed` for the selected one. Undo, Redo, Zoom in, Zoom out, and Reset view are icon buttons with those names. Undo and Redo are disabled when their stacks are empty. Zoom in is disabled at `4`. Zoom out is disabled at `0.25`.

### Storage is the stroke list only

`src/drawing/storage.ts` follows the music parser: `parseBoard`, `loadBoard`, and `saveBoard`, with an injectable storage object. The key is `drawing-board`. The document is `{ strokes }`. A stroke must have a string id, a string color, a finite width, and points with finite `x` and `y` and a pressure from 0 to 1. Missing text, invalid JSON, or a failed shape check returns `{ strokes: [] }`.

The page loads once on mount into empty past and future, with the default camera. It saves after a committed stroke, erase, undo, redo, or clear. It does not save on pointer move, and it does not save the camera. A reload therefore restores strokes, shows the origin at zoom 1, and leaves both history buttons disabled.

## Risks / Trade-offs

- [A browser hides Apple Pencil from `any-pointer`] → The first `pen` event sets the visit flag. Until that event, a finger behaves like a phone and can draw. After it, a finger pans.
- [A palm arrives before the pencil is down] → The spec only rejects palm input while a pencil is down. An early palm can still start a touch. `touch-action: none` still blocks scroll and callouts.
- [Canvas resize clears the bitmap] → The page redraws from the stroke list after resize and after every camera change. The bitmap is not the document.
- [A long stroke makes hit testing slow] → The document is one local board. Segment tests stay in the pure module. A spatial index is deferred until a board is actually too heavy.
- [`devicePixelRatio` changes on zoom or moving between screens] → The canvas resets its backing store from the new ratio and redraws. Points stay in board units.
- [A bad `drawing-board` value would crash the page] → The parser returns an empty stroke list.
- [Keyboard `=` and `_` zoom as well as `+` and `-`] → Those are the same physical keys without Shift. Typing inside a real text control still does not zoom. This page has no text control except the clear confirmation's buttons, which are not typing targets.

## Migration Plan

1. Add the pure board, camera, and storage modules, with unit tests for add, pressure thickness, erase, undo, redo, clear, and invalid storage.
2. Add the Drawing page, the `/projects/drawing` route, the header title, and the Projects parent with its Drawing child.
3. Confirm `npm test` and `npm run build`. The build still emits `dist/404.html`.
4. Merging to `main` publishes through the existing workflow. No Pages setting changes.
5. Rollback is reverting the commit. There is no server data. A leftover `drawing-board` key is unused after rollback and can stay.

## Open Questions

None. The parent-menu pattern, the canvas document, the zoom limits, the pen-versus-finger split, and the decision not to persist the camera are settled above.
