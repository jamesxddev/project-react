# Spec Delta

## Purpose

Let people sketch freehand on one paper board under Projects, including with Apple Pencil, and keep those strokes in the browser.

## ADDED Requirements

### Requirement: The board fills the page under a toolbar
The Drawing page SHALL show one board that fills the space under the header, with a toolbar along the top of that space. The board surface SHALL be a light paper color in both light mode and dark mode so ink stays readable. The shell around the board SHALL use the existing theme tokens. The page SHALL be usable on desktop, tablet, and mobile.

#### Scenario: Toolbar sits above the board
- **WHEN** the user opens `/projects/drawing`
- **THEN** a toolbar is shown along the top of the space under the header
- **THEN** the board fills the remaining space

#### Scenario: Paper stays light in both themes
- **WHEN** the user views the board in light mode and in dark mode
- **THEN** the board surface is a light paper color in both themes
- **THEN** a black stroke on that surface stays readable

### Requirement: Narrow screens keep the toolbar and the board
On a narrow screen the toolbar SHALL wrap or scroll sideways and SHALL stay on screen. The board SHALL still receive the pencil.

#### Scenario: Toolbar remains available
- **WHEN** the user views the Drawing page on a narrow screen
- **THEN** the toolbar stays on screen by wrapping or scrolling sideways
- **THEN** the board still accepts a pencil stroke

### Requirement: The user can pan and zoom
The user SHALL be able to pan the board and zoom it. Strokes SHALL stay fixed in board coordinates while the view moves. Zoom SHALL stop at a nearest limit and a farthest limit. Zoom in, Zoom out, and Reset view SHALL be icon buttons with accessible names. Zoom in SHALL be disabled at the nearest limit. Zoom out SHALL be disabled at the farthest limit. Reset view SHALL return to the default framing with the origin of the board in view and SHALL NOT remove strokes.

#### Scenario: Pan and zoom leave strokes in place
- **WHEN** the board has a stroke and the user pans or zooms
- **THEN** that stroke keeps the same board coordinates
- **THEN** the stroke is not stretched or moved relative to the board

#### Scenario: Zoom stops at the limits
- **WHEN** the view is at the nearest zoom
- **THEN** Zoom in is disabled
- **WHEN** the view is at the farthest zoom
- **THEN** Zoom out is disabled

#### Scenario: Reset view shows the origin
- **WHEN** the user has panned and zoomed and then activates Reset view
- **THEN** the view returns to the default framing
- **THEN** the origin of the board is in view
- **THEN** the strokes are unchanged

### Requirement: Wheel, pinch, and keyboard zoom use the same limits
The pointer wheel over the board SHALL zoom between the same nearest and farthest limits. A pinch on a touch screen SHALL zoom between those same limits. While the Drawing page is open, the + key SHALL zoom in and the − key SHALL zoom out between those same limits, unless the user is typing in another control.

#### Scenario: Wheel and pinch stop at the limits
- **WHEN** the pointer wheel or a pinch would pass the nearest or farthest zoom
- **THEN** the view stays at that limit

#### Scenario: Keyboard zoom
- **WHEN** the Drawing page is open and focus is not in another control
- **THEN** + zooms in
- **THEN** − zooms out

#### Scenario: Typing is left alone
- **WHEN** the user is typing in another control
- **THEN** + and − do not zoom the board

### Requirement: Pen, Eraser, and Hand
The toolbar SHALL offer Pen, Eraser, and Hand as icon buttons with accessible names, and SHALL indicate which tool is selected. Pen SHALL be selected when the page opens. Pen SHALL lay down a freehand stroke in the chosen color and width. Eraser SHALL remove each whole stroke the pointer passes over and SHALL NOT leave a smear. Hand SHALL pan the board. On a device with a pen, a finger SHALL pan the board even when Pen is selected, except while a pencil is down.

#### Scenario: Pen is selected on open
- **WHEN** the user opens the Drawing page
- **THEN** Pen is the selected tool

#### Scenario: Eraser removes whole strokes
- **WHEN** Eraser is selected and the pointer passes over a stroke
- **THEN** that whole stroke is removed
- **THEN** no partial smear is left on the board

#### Scenario: Hand pans
- **WHEN** Hand is selected and the user drags on the board
- **THEN** the board pans
- **THEN** no stroke is added

### Requirement: Color and width apply to the next stroke
The toolbar SHALL offer black, red, orange, green, blue, and purple. Black SHALL be selected when the page opens. The toolbar SHALL offer thin, medium, and thick widths. Medium SHALL be selected when the page opens. Thin SHALL be 2 board units, medium SHALL be 4 board units, and thick SHALL be 8 board units. The chosen color and width SHALL apply only to strokes added after the change. Strokes already on the board SHALL keep the color and width they had when they were drawn.

#### Scenario: Defaults are black and medium
- **WHEN** the user opens the Drawing page
- **THEN** black is the selected ink
- **THEN** medium is the selected width

#### Scenario: Existing strokes keep their ink
- **WHEN** a black medium stroke is on the board and the user selects red and thick
- **THEN** the existing stroke stays black and medium
- **THEN** the next pen stroke is red and thick

### Requirement: Undo, redo, and clear
Undo and Redo SHALL be icon buttons with accessible names. Undo SHALL remove the last stroke change. Redo SHALL put that change back. Each SHALL be disabled when it has nothing to do. One completed pen stroke, one eraser gesture, and one confirmed clear SHALL each count as a single stroke change. Clear SHALL ask for confirmation before removing strokes. Cancel SHALL leave the board unchanged. Confirming Clear SHALL remove every stroke, and that clear SHALL be undoable.

#### Scenario: Undo and redo one stroke
- **WHEN** the user adds a stroke and then activates Undo
- **THEN** that stroke is removed
- **THEN** Redo puts that stroke back

#### Scenario: Nothing to undo or redo
- **WHEN** there is no stroke change to undo
- **THEN** Undo is disabled
- **WHEN** there is no stroke change to redo
- **THEN** Redo is disabled

#### Scenario: Cancel clear
- **WHEN** the board has strokes and the user starts Clear and then cancels
- **THEN** the strokes remain

#### Scenario: Clear can be undone
- **WHEN** the user confirms Clear
- **THEN** every stroke is removed
- **THEN** Undo restores those strokes

### Requirement: A stroke is one pointer from press to release
A stroke SHALL be the path of one pointer from press to release. The stroke SHALL appear while the pointer moves, not only after release. Releasing the pointer SHALL end the stroke. A second pointer SHALL NOT start a second stroke. If the pointer leaves the board while still down, the stroke SHALL continue until that pointer is released.

#### Scenario: The stroke appears during the drag
- **WHEN** the user presses Pen on the board and moves the pointer
- **THEN** the stroke is visible along the path already traveled
- **THEN** releasing the pointer ends the stroke

#### Scenario: A second pointer does not draw
- **WHEN** one pointer is already drawing and a second pointer contacts the board
- **THEN** the second pointer does not start a stroke

#### Scenario: Leaving the board does not end the stroke
- **WHEN** the pointer leaves the board while still down and then is released
- **THEN** the stroke continues until that release

### Requirement: Strokes use board coordinates and pressure
Each stroke SHALL be stored as points in board coordinates so pan and zoom do not warp it. When the pointer reports pressure, a harder press SHALL make a thicker stroke, and the thickness at a point SHALL be the chosen width multiplied by that pressure. That thickness SHALL NOT exceed the chosen width. When the pointer reports no pressure, the stroke SHALL use the chosen width evenly, and each stored point SHALL record pressure 0.5. Pressure SHALL be a number from 0 to 1.

#### Scenario: Pressure thickens the stroke
- **WHEN** a pen stroke reports a higher pressure at one point than at another
- **THEN** the higher-pressure point is thicker
- **THEN** neither point is thicker than the chosen width

#### Scenario: No pressure uses an even width
- **WHEN** the pointer reports no pressure
- **THEN** the stroke uses the chosen width evenly
- **THEN** each stored point has pressure 0.5

#### Scenario: Camera moves do not warp points
- **WHEN** the user pans or zooms after drawing a stroke
- **THEN** the stored points keep the same board coordinates

### Requirement: Pencil, finger, and mouse
The page SHALL use pointer events so a pencil is a pen. A pointer of type pen SHALL draw with Pen and erase with Eraser. Apple Pencil SHALL be able to draw as soon as the page is open, with no extra mode and no long-press. While a pencil is down, a finger or palm SHALL NOT start a stroke and SHALL NOT pan. While the pencil is up, one finger SHALL pan the board and two fingers SHALL pinch to zoom, including while Pen or Eraser is selected. On a desktop, the mouse SHALL draw, erase, or pan according to the selected tool, and the wheel SHALL zoom. On a phone with no pencil, a finger SHALL draw when Pen or Eraser is selected, and Hand SHALL pan.

#### Scenario: Pencil draws immediately
- **WHEN** the user touches the board with Apple Pencil as soon as the page is open
- **THEN** Pen lays down a stroke
- **THEN** no mode switch or long-press is required

#### Scenario: Finger and palm wait while the pencil is down
- **WHEN** the pencil is down and a finger or palm contacts the board
- **THEN** that contact does not start a stroke
- **THEN** that contact does not pan the board

#### Scenario: Finger pans and pinches when the pencil is up
- **WHEN** the pencil is up and Pen or Eraser is selected
- **THEN** one finger drags to pan the board
- **THEN** two fingers pinch to zoom

#### Scenario: Mouse follows the selected tool
- **WHEN** the user uses a mouse on a desktop
- **THEN** the pointer draws, erases, or pans according to the selected tool
- **THEN** the wheel zooms the board

#### Scenario: A phone finger draws with Pen
- **WHEN** the device has no pencil and Pen or Eraser is selected
- **THEN** one finger draws or erases
- **WHEN** Hand is selected on that device
- **THEN** one finger pans

### Requirement: The board does not take over the page
While a pencil or a finger is on the board, the board SHALL NOT scroll the page, select text, or open a callout.

#### Scenario: Contact stays on the board
- **WHEN** a pencil or a finger is on the board
- **THEN** the page does not scroll
- **THEN** text is not selected
- **THEN** no callout opens

### Requirement: The board is saved in the browser
The board SHALL be stored in local storage under the key `drawing-board`. The stored value SHALL be an object with a `strokes` array. Each stroke SHALL have a unique string `id` generated in the browser, a `color`, a `width` in board units, and `points`. Each point SHALL have `x` and `y` in board coordinates and `pressure` from 0 to 1. Black SHALL be stored as `#111111`. A reload SHALL restore the strokes and then show the default view. A reload SHALL NOT restore the previous zoom. Undo and redo history SHALL apply to the current visit only. A reload SHALL keep the strokes and SHALL clear undo and redo.

#### Scenario: A stroke survives reload
- **WHEN** the user draws a stroke and reloads `/projects/drawing`
- **THEN** that stroke is on the board
- **THEN** the view is the default framing
- **THEN** Undo and Redo are disabled

#### Scenario: Stored shape
- **WHEN** a medium black stroke is saved from a pointer that reported pressure 0.6 at board position (12, 40)
- **THEN** the stored stroke includes a unique id, color `#111111`, width 4, and a point with x 12, y 40, and pressure 0.6

### Requirement: Missing or invalid storage starts empty
If the stored value is missing, unreadable, or not a list of strokes with id, color, width, and points of x, y, and pressure, the page SHALL start with an empty board.

#### Scenario: Nothing stored
- **WHEN** the user opens the Drawing page and no `drawing-board` value is stored
- **THEN** the board has no strokes

#### Scenario: Invalid stored value
- **WHEN** the stored `drawing-board` value is not the stroke list described above
- **THEN** the board starts empty

### Requirement: Stroke changes are determined by board state
Adding a stroke, erasing strokes, undo, redo, and clear SHALL each be a transition of the board state. The same state and the same action SHALL produce the same next state without drawing pixels. A restored stroke whose every point has pressure 0.5 SHALL be drawn at the chosen width evenly. Any other restored point SHALL be drawn at the chosen width multiplied by its stored pressure, never thicker than that width.

#### Scenario: The same action produces the same strokes
- **WHEN** the same board state receives the same add, erase, undo, redo, or clear action
- **THEN** the resulting strokes match
- **THEN** producing that result does not require drawing pixels

#### Scenario: Restored even strokes stay even
- **WHEN** a reloaded stroke has pressure 0.5 on every point
- **THEN** that stroke is drawn at its chosen width evenly

### Requirement: One board and no extra tools
The page SHALL offer one board and SHALL NOT ask the user to name it. The page SHALL NOT offer text, sticky notes, shapes, photos, connectors, stroke selection, moving or resizing a stroke, export, print, collaboration, accounts, sync, Apple Pencil double-tap, pencil hover, a ruler, snapping, or layers.

#### Scenario: The page is only the one board
- **WHEN** the user opens `/projects/drawing`
- **THEN** one board is shown
- **THEN** no control creates a second board or names the board
- **THEN** no control offers the excluded tools
