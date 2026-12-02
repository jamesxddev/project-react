# Spec Delta

## Purpose

Let people open Drawing from an expandable Projects item in the sidebar while the existing Projects page stays available at its current address.

## ADDED Requirements

### Requirement: Projects stays between Entertainment and Settings
The primary navigation SHALL list Projects immediately after Entertainment and immediately before Settings. Projects SHALL keep the Folder icon before its label. Home, Entertainment, Settings, and every other existing menu item SHALL keep their current labels, order, and destinations.

#### Scenario: Projects follows Entertainment
- **WHEN** the sidebar lists primary navigation
- **THEN** Entertainment is listed before Projects
- **THEN** Settings is listed after Projects
- **THEN** a Folder icon is shown immediately before the Projects label

#### Scenario: Other destinations stay in place
- **WHEN** the sidebar lists primary navigation
- **THEN** every menu item other than Projects keeps its current order and destination
- **THEN** opening `/projects` directly still shows the current Projects page

### Requirement: Projects expands and collapses
Projects SHALL be a parent item. Activating Projects SHALL toggle its children between visible and hidden and SHALL NOT change the current page. A chevron SHALL show whether Projects is expanded or collapsed and SHALL rotate when that state changes.

#### Scenario: Expand shows the child
- **WHEN** Projects is collapsed and the user activates it
- **THEN** its child items are shown
- **THEN** the chevron indicates the expanded state
- **THEN** the current page does not change

#### Scenario: Collapse hides the child
- **WHEN** Projects is expanded and the user activates it
- **THEN** its child items are hidden
- **THEN** the chevron indicates the collapsed state
- **THEN** the current page does not change

### Requirement: Drawing is the Projects child
Projects SHALL contain one child, named Drawing, shown indented under Projects with a Pencil icon immediately before the label. Activating Drawing SHALL open `/projects/drawing`.

#### Scenario: Child is indented under Projects
- **WHEN** Projects is expanded
- **THEN** Drawing is listed under Projects
- **THEN** Drawing is indented relative to Projects
- **THEN** a Pencil icon is shown immediately before the Drawing label

#### Scenario: Child opens Drawing
- **WHEN** the user activates Drawing
- **THEN** the app shows the Drawing page at `/projects/drawing`

### Requirement: The active Drawing page keeps Projects open
While `/projects/drawing` is the current page, Projects SHALL stay expanded and Drawing SHALL be shown as the selected navigation item. The header SHALL show Drawing as the current page title. Opening or refreshing `/projects/drawing` on the published site SHALL show this page inside the existing shell.

#### Scenario: Direct visit selects Drawing
- **WHEN** the current page is `/projects/drawing`
- **THEN** Projects is expanded
- **THEN** Drawing is shown as selected
- **THEN** the header title is Drawing

#### Scenario: Published route loads the page
- **WHEN** the user opens or refreshes `/projects/drawing` on the published site
- **THEN** the Drawing page is shown inside the existing shell

### Requirement: Projects and Drawing icons match the existing menu
The Projects and Drawing icons SHALL come from the same icon library as the other menu items. They SHALL use the same hover behavior, the same active color, and SHALL stay visible against the sidebar in light mode and in dark mode.

#### Scenario: Hover and active color match the other items
- **WHEN** the user points at Projects or Drawing, and when Drawing is selected
- **THEN** those icons follow the same hover behavior and active color as the other menu icons

#### Scenario: Icons stay visible in both themes
- **WHEN** the app is in light mode and in dark mode
- **THEN** the Projects and Drawing icons remain visible against the sidebar
