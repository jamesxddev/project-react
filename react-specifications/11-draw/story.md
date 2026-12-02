## User Story: Drawing under Projects

**As a** user of the web app,
**I want** a Drawing page under the Projects menu with a freeform board I can draw on,
**So that** I can sketch on the page, including with Apple Pencil when I open it on an iPad.

---

### Scope

1. Turn the existing **Projects** item into a parent menu, and add a child menu named **Drawing**.
2. Create a **Drawing** page at `/projects/drawing`.
3. Show one board that fills the page: a large surface the user can pan and zoom, in the spirit of Apple Freeform.
4. Let the user draw freehand strokes with a pen, erase them, undo, and redo.
5. On an iPad, Apple Pencil draws. A finger pans the board, and a pinch zooms it.

This is a static React app. The board lives in the browser. There is no backend, account, or sync.

The existing `/projects` page stays as it is. Typing that address still opens it. The sidebar **Projects** row expands and collapses; it no longer navigates by itself.

---

### Sidebar

| Order | Menu     | Type            | Icon (suggested) | Route              |
|-------|----------|-----------------|------------------|--------------------|
| 4     | Projects | Parent (expand) | Folder           | —                  |
| 4.1   | Drawing  | Child           | Pencil           | `/projects/drawing`|

Use the existing icon library (Lucide). Projects already exists between Entertainment and Settings; change it from a link into a parent and add Drawing as its only child. Leave every other menu item unchanged.

---

### Acceptance Criteria

#### Sidebar — Drawing

- [ ] **Projects** stays between **Entertainment** and **Settings**, with the Folder icon, and shows a chevron for expanded or collapsed.
- [ ] Clicking **Projects** expands or collapses its children. The chevron rotates when toggled.
- [ ] **Drawing** appears indented under **Projects**, with a Pencil icon before the label.
- [ ] Clicking **Drawing** opens `/projects/drawing`.
- [ ] When the Drawing page is active, **Projects** stays expanded and **Drawing** is highlighted as active.
- [ ] The header title on that route is **Drawing**.
- [ ] The icon matches the other menu icons: same library, hover behavior, active color, and light and dark mode.
- [ ] The route works on GitHub Pages with the app's existing router setup.
- [ ] `/projects` still renders the current Projects page.

#### The board

The board is the page body. It behaves like a sheet of paper on an infinite surface.

- [ ] The board fills the space under the header. A toolbar sits along the top of that space.
- [ ] The surface is a light paper color in both light and dark mode, so ink stays readable. The shell around it uses the existing theme tokens.
- [ ] The user can pan the board and zoom it. The drawing stays put on the board while the camera moves.
- [ ] **Zoom in**, **Zoom out**, and **Reset view** are icon buttons with accessible names.
- [ ] Zoom stops at a near limit and a far limit. The button that would pass that limit is disabled.
- [ ] **Reset view** returns to the default framing, with the origin of the board in view.
- [ ] The pointer wheel over the board zooms between the same limits. On a touch screen, a pinch does the same.
- [ ] Keyboard **+** zooms in and **−** zooms out while the page is open, unless the user is typing in another control.
- [ ] The layout works on desktop, tablet, and mobile. On a narrow screen the toolbar wraps or scrolls sideways and stays on screen, and the board still receives the pencil.

#### Tools

The toolbar holds the drawing tools. **Pen** is selected when the page opens.

| Tool   | What it does                                                                 |
|--------|-------------------------------------------------------------------------------|
| Pen    | Lays down a freehand stroke in the chosen color and width.                   |
| Eraser | Removes whole strokes the pointer passes over. It does not leave a smear.    |
| Hand   | Pans the board. On a device with a pen, a finger pans even when Pen is selected. |

- [ ] Pen, Eraser, and Hand are icon buttons with accessible names. The selected tool is indicated.
- [ ] A color control offers these inks: black, red, orange, green, blue, purple. Black is the default.
- [ ] A width control offers thin, medium, and thick. Medium is the default.
- [ ] Color and width apply to the next pen stroke. They do not change strokes already on the board.
- [ ] **Undo** removes the last stroke change. **Redo** puts it back. Both are icon buttons with accessible names, and each is disabled when it has nothing to do.
- [ ] **Clear** asks for confirmation, then removes every stroke. Cancel leaves the board unchanged. Clear itself can be undone.

#### Drawing with a pointer

- [ ] A stroke is the path of one pointer from press to release. Releasing the pointer ends the stroke.
- [ ] The stroke appears while the pointer moves, not only after release.
- [ ] A second pointer does not start a second stroke.
- [ ] Leaving the board with the pointer still down continues the stroke until the pointer is released.
- [ ] Strokes are stored as points in board coordinates, so pan and zoom do not warp them.
- [ ] When the pen reports pressure, a harder press makes a thicker stroke inside the chosen width. When it does not, the stroke uses that width evenly.
- [ ] Adding a stroke, erasing strokes, undo, redo, and clear live in plain functions of the board state so they can be unit tested without drawing pixels.

#### iPad and Apple Pencil

The page uses pointer events so a pencil is a pen, not a mouse pretending to click.

- [ ] A pointer of type `pen` draws with the Pen tool and erases with the Eraser tool.
- [ ] Apple Pencil can draw as soon as the page is open. No extra mode and no long-press.
- [ ] While the pencil is down, a finger or palm does not start a stroke and does not pan.
- [ ] When the pencil is up, one finger drags to pan the board and two fingers pinch to zoom, including while Pen or Eraser is selected.
- [ ] The board does not scroll the page, select text, or open a callout while the pencil or a finger is on it.
- [ ] On a desktop, the mouse draws, erases, or pans according to the selected tool. The wheel zooms.
- [ ] On a phone with no pencil, a finger draws when Pen or Eraser is selected, and Hand pans.

#### Saved board

Store the board in `localStorage` under the key `drawing-board`.

```json
{
  "strokes": [
    {
      "id": "stroke-id",
      "color": "#111111",
      "width": 4,
      "points": [{ "x": 12, "y": 40, "pressure": 0.6 }]
    }
  ]
}
```

- [ ] `x` and `y` are board coordinates. `pressure` is from 0 to 1. When the pointer has no pressure, store `0.5`.
- [ ] `width` is the chosen width in board units: thin `2`, medium `4`, thick `8`.
- [ ] Ids are unique strings generated in the browser.
- [ ] A reload restores the strokes, then fits the default view. It does not restore the previous zoom.
- [ ] If the stored value is missing or invalid, start with an empty board.
- [ ] Undo history is for the current visit only. A reload keeps the strokes and clears undo and redo.

---

### Out of Scope

- More than one board, or naming a board
- Text, sticky notes, shapes, photos, and connectors
- Selecting a stroke and moving or resizing it
- Exporting or printing the board
- Collaboration, accounts, and syncing across devices
- Apple Pencil double-tap and pencil hover
- A ruler, snapping, or layers

---

### Definition of Done

- [ ] **Projects** expands, **Drawing** is its child, and `/projects/drawing` renders inside the existing shell.
- [ ] The page shows a paper board with pen, eraser, hand, color, width, undo, redo, clear, and zoom.
- [ ] Freehand strokes appear while drawing, survive a reload, and can be erased or cleared.
- [ ] On an iPad, Apple Pencil draws and a finger pans and pinches. A palm does not draw.
- [ ] Unit tests cover adding a stroke, pressure changing width, erasing a stroke, undo and redo, and clear.
- [ ] Light mode, dark mode, and a narrow viewport were checked on the Drawing page.
- [ ] `/projects` and the other existing routes still behave as before.
