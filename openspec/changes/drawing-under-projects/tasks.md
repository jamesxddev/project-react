# Tasks

## 1. Board rules

- [x] 1.1 Add `src/drawing/board.ts` with the stroke and board types, `thickness` as chosen width times pressure clamped from 0 to 1, `addStroke`, and the redraw rule that a stroke whose every point is pressure 0.5 uses the chosen width evenly while any other point uses `thickness`, and verify `src/drawing/board.test.ts` passes `npm test` for a medium black stroke keeping color `#111111` and width 4, a higher pressure producing a greater thickness that never exceeds the chosen width, pressure 0.5 on every point drawing at that width evenly, and a later color or width change leaving the committed stroke unchanged
- [x] 1.2 Add `strokesHitAt`, `eraseStrokes`, `undo`, `redo`, and `clearBoard` in `src/drawing/board.ts`, treating one added stroke, one erase of every hit stroke, and one clear as a single history step, and verify `npm test` passes for a hit within half the stroke width or at least 4 board units removing the whole stroke, a farther point removing nothing, undo and redo of an add, an erase, and a clear, disabled-empty past and future stacks, and the same action on the same state producing the same strokes

## 2. Camera

- [x] 2.1 Add `src/drawing/camera.ts` with the default `{ x: 0, y: 0, zoom: 1 }`, zoom clamped to 0.25 and 4, zoom in and zoom out by a factor of 1.25, pan by the screen delta divided by zoom, screen and board conversion through the canvas center, zoom about a pointer, and reset, and verify `npm test` passes for the origin staying at the center at the default zoom, a point keeping its board coordinates after pan and zoom, zoom stopping at 4 and 0.25, and reset restoring the default camera without a stroke argument

## 3. Storage

- [x] 3.1 Add `src/drawing/storage.ts` with the key `drawing-board`, `parseBoard`, `loadBoard`, and `saveBoard` on an injectable `getItem` and `setItem`, returning `{ strokes: [] }` for missing, unreadable, or wrongly shaped values, and verify `npm test` round-trips a stroke with a string id, color `#111111`, width 4, and a point `{ x: 12, y: 40, pressure: 0.6 }`, rejects a point with pressure outside 0 to 1, and does not read or write the camera or undo stacks

## 4. Drawing page

- [x] 4.1 Build `src/pages/DrawingPage.tsx` and the `--drawing-paper: #f4f0e6` token in `src/index.css` for both themes so the page fills `.shell-body` with a toolbar above a canvas, opens on Pen, black, and medium, and offers Pen, Eraser, Hand, the six inks, thin 2, medium 4, thick 8, Undo, Redo, Clear, Zoom in, Zoom out, and Reset view as named buttons with `aria-pressed` on the selected tool, ink, and width, and verify a static render shows those names, the three defaults, paper `#f4f0e6` in light and dark mode, and a toolbar that wraps or scrolls while the canvas keeps `touch-action: none`
- [x] 4.2 Draw committed strokes and the in-progress stroke on a canvas whose backing store follows `devicePixelRatio`, redrawing after resize, and verify a pen drag shows the path before pointer up, pointer up commits one stroke, a second pointer does not start another stroke, and leaving the canvas with the pointer down continues the stroke until release
- [x] 4.3 Handle pointer types on the canvas: a pen draws or erases, a mouse follows the selected tool and the wheel zooms, a touch draws only when the device has not been classed as having a pen, a finger pans and a pinch zooms once `(any-pointer: fine)` with `(pointer: coarse)` matches or a pen event has been seen, and touch is ignored while a pen is down, and verify those five cases plus Hand panning without adding a stroke and one eraser drag removing every hit stroke as a single undo step
- [x] 4.4 Wire zoom buttons, the wheel, pinch, and the `+`, `=`, `-`, and `_` keys through the camera helpers, ignore those keys while the event target is an input, textarea, select, or contenteditable element, disable Zoom in at 4 and Zoom out at 0.25, and verify Reset view returns to the origin at zoom 1 without removing strokes and a typing target does not zoom
- [x] 4.5 Load `drawing-board` once into empty undo and redo stacks and the default camera, save only after a committed stroke, erase, undo, redo, or confirmed clear, and ask "Clear the board?" with Clear and Cancel in the toolbar, and verify Cancel leaves the strokes, confirm then Undo restores them, a reload shows the saved strokes at zoom 1 with both history buttons disabled, and a missing or invalid stored value shows an empty board

## 5. Navigation

- [x] 5.1 Export `drawingPath` as `/projects/drawing`, route it to `DrawingPage` beside the existing `projects` route, map the header title to Drawing, and change Projects in `src/shell/Sidebar.tsx` into a `nav-group` button with `Folder` and `ChevronDown` between Entertainment and Settings, with one indented `Pencil` child, forcing the group open only on `drawingPath` and clearing that flag when the user leaves it, and verify `src/shell/Sidebar.test.tsx` shows Projects between Entertainment and Settings, toggles the child without changing the page, opens `/projects/drawing` from Drawing, keeps Projects expanded and Drawing selected with the header title Drawing, and still renders the current Projects page at `/projects`

## 6. Check

- [x] 6.1 Run `npm test` and `npm run build`, and verify the tests pass, `src/main.tsx` still uses `BrowserRouter` and not `HashRouter`, and the build still writes `dist/404.html`
- [ ] 6.2 In the browser, draw a stroke, erase it, undo and redo, clear and cancel, reload the saved strokes at the default view, zoom with the buttons, the wheel, and `+` and `-` until the limit buttons disable, reset the view, and confirm light mode, dark mode, and a narrow width keep the toolbar on screen and the board able to receive a pencil, while `/projects` and the other existing routes still behave as before
