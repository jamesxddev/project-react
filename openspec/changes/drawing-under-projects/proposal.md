# Proposal

## Why

Projects is a single page with nowhere to sketch. A Drawing page under that menu gives a freeform board in the browser, including Apple Pencil on an iPad, without an account or a backend.

## What Changes

- Turn the existing **Projects** sidebar item into a parent between **Entertainment** and **Settings**. It keeps the Folder icon and gains a chevron. Clicking it expands or collapses its children and no longer navigates by itself. Typing `/projects` still opens the current Projects page. Every other menu item stays as it is.
- Add **Drawing** as the only child, indented, with a Pencil icon from the existing Lucide set. Selecting it opens `/projects/drawing`. While that page is current, Projects stays expanded, Drawing is the selected item, and the header title is Drawing. Icons match the other menu items in hover, active color, and light and dark mode. The route uses the app's existing GitHub Pages router setup.
- The page body is one board that fills the space under the header, with a toolbar along the top of that space. The surface is a light paper color in both light and dark mode so ink stays readable. The shell around it uses the existing theme tokens. The user can pan and zoom. Strokes stay put on the board while the camera moves. Zoom stops at a near limit and a far limit. **Zoom in**, **Zoom out**, and **Reset view** are icon buttons with accessible names; the button that would pass a limit is disabled. Reset returns to the default framing, with the origin in view. The pointer wheel and a pinch zoom between the same limits. Keyboard **+** and **−** zoom while the page is open, unless the user is typing in another control. On a narrow screen the toolbar wraps or scrolls sideways and stays on screen.
- **Pen** is selected when the page opens. **Pen** lays down a freehand stroke in the chosen color and width. **Eraser** removes whole strokes the pointer passes over and does not leave a smear. **Hand** pans the board. On a device with a pen, a finger pans even when Pen is selected. Pen, Eraser, and Hand are icon buttons with accessible names, and the selected tool is indicated. Ink colors are black, red, orange, green, blue, and purple (black by default). Widths are thin, medium, and thick (medium by default). Color and width apply to the next pen stroke only.
- **Undo** removes the last stroke change and **Redo** puts it back. Both are icon buttons with accessible names, and each is disabled when it has nothing to do. **Clear** asks for confirmation, then removes every stroke. Cancel leaves the board unchanged. Clear itself can be undone.
- A stroke is the path of one pointer from press to release and appears while the pointer moves. A second pointer does not start a second stroke. Leaving the board with the pointer still down continues the stroke until release. Strokes are stored as points in board coordinates, so pan and zoom do not warp them. When the pen reports pressure, a harder press makes a thicker stroke inside the chosen width; otherwise the stroke uses that width evenly. Adding a stroke, erasing, undo, redo, and clear live in plain functions of the board state so they can be unit tested without drawing pixels.
- Pointer events treat a pencil as a pen. A pointer of type `pen` draws with Pen and erases with Eraser. Apple Pencil can draw as soon as the page is open, with no extra mode and no long-press. While the pencil is down, a finger or palm does not start a stroke and does not pan. When the pencil is up, one finger pans and two fingers pinch, including while Pen or Eraser is selected. The board does not scroll the page, select text, or open a callout while the pencil or a finger is on it. On a desktop, the mouse follows the selected tool and the wheel zooms. On a phone with no pencil, a finger draws when Pen or Eraser is selected, and Hand pans.
- Store the board in `localStorage` under `drawing-board`: strokes with a unique id, a color, a width in board units (thin `2`, medium `4`, thick `8`), and points `{ x, y, pressure }` where pressure is 0 to 1, or `0.5` when the pointer has no pressure. A reload restores the strokes and fits the default view. It does not restore the previous zoom. Missing or invalid storage starts empty. Undo history is for the current visit only.
- Out of scope: more than one board or naming a board, text, sticky notes, shapes, photos, connectors, selecting or moving a stroke, export or print, collaboration, accounts, sync, Apple Pencil double-tap and hover, a ruler, snapping, and layers.

## Capabilities

### New Capabilities

- `projects-menu`: Projects as an expandable parent between Entertainment and Settings, the Drawing child, the `/projects/drawing` route and header title, and the rule that `/projects` still opens the current Projects page.
- `drawing-board`: The paper board, pan and zoom, pen, eraser, hand, color, width, undo, redo, clear, pointer and Apple Pencil behavior, and browser persistence of strokes.

### Modified Capabilities

None. `openspec list --specs` is empty. The expandable-parent pattern for Health and Entertainment lives in the sidebar code and on other changes, not under `openspec/specs/`. This change specifies the Projects parent on `projects-menu` so it does not add a second navigation capability.

## Impact

- Changes the Projects row in `src/shell/Sidebar.tsx` from a link into an expandable parent, adds the Drawing title in `src/shell/Header.tsx`, and adds the `/projects/drawing` route in `src/App.tsx` beside the existing `projects` route. A new page module owns the toolbar and the board. Stroke, erase, undo, redo, and clear rules stay in plain functions, covered by unit tests for adding a stroke, pressure changing width, erasing a stroke, undo and redo, and clear.
- Persistence is one `localStorage` key. No backend, database, API, or new deploy pipeline. Light and dark mode and the existing shell already exist; the page uses them, including a narrow toolbar. Publishing stays on the current GitHub Pages setup.
- `/projects` and the other existing routes keep their current behavior. The sidebar **Projects** row is the only navigation control whose click changes: it expands and collapses instead of navigating.
