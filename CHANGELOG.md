# Changelog

All notable changes to this project will be documented in this file.

## [1.1.0] - 26-12-2026
### Fixed
- The handles and border now stay on the image when you scroll an editor with a fixed height, and are cut off at the edge of the text area. The `min-height` / `max-height` / `overflow` CSS from the README is no longer needed for this, but still works
- The mouse wheel now scrolls a fixed-height editor when the pointer is over the selected image
- The selected image is no longer tinted blue in Firefox
- Screen readers no longer read out the size badge and help icon as stray text after the editor's content
- Dragging a handle no longer distorts the image. Rounding errors used to add up on every mouse move, so slow drags stretched or squashed it
- Shrinking an image to the minimum size and dragging it back out no longer turns it into a square. Proportional resizing now stops when either side reaches its minimum
- Dragging any handle away from the image now makes it bigger. The left handles used to shrink it, and so did the top handles when dragged up
- Right-clicking or middle-clicking a handle no longer starts a resize
- Options set to `undefined`, including single styles such as `handleStyles: { width: undefined }`, now use their defaults. Before, `positions: undefined` crashed and `minWidth: undefined` resized the image to 0×0
- The selected image is no longer tinted by the selection highlight in high-contrast modes (Windows contrast themes / `forced-colors`)
- In high-contrast modes the handles use the system highlight color, and the badge, help icon and tooltip have an outline. Before, they blended into dark or transparent images

### Changed
- Badge, help icon and tooltip text is now dark (`#1a1a1a`) instead of white, for readable contrast on the light blue background. If you set only a dark `backgroundColor` in `displaySizeStyles`, set `color` too
- The default overlay outline now has dark dashes and a light inner line, so it stays visible on any image. A custom border in `overlayStyles` replaces both

---

## [1.0.17] - 29-11-2026
### Updated
- Vite v8.4.0 project build
- Publish workflow now runs on Node 26 (was Node 24)

---

## [1.0.16] - 12-10-2026
### Fixed
- Images can no longer be resized in read-only mode (`readOnly: true` or `quill.disable()`). Before, the resize showed on screen, but Quill didn't record it until the next edit after re-enabling
- One resize is now one edit: a single undo step, and no full document rebuild on every frame of the drag
- Calling `destroy()` more than once no longer throws

---

## [1.0.15] - 12-10-2026
### Fixed
- Moving the cursor no longer makes Quill rebuild its copy of the document on every selection change, which made typing and navigation slow in large documents

---

## [1.0.14] - 29-09-2026
### Fixed
- Placing the cursor just before an image no longer opens the resize UI
- `destroy()` now removes the no-selection class from the editor, so text selection stays visible if the module is destroyed while an image is selected

---

## [1.0.13] - 07-08-2026
### Changed
- `dist/` removed from version control — package is now built and published via GitHub Actions CI
- Updated publish workflow: trigger changed to `published`, Node bumped to 24, added install/build/typecheck steps
- `CHANGELOG.md` added to npm package files

---

## [1.0.12] - 30-07-2026
### Updated
- Peer dependency range expanded to `>=1.3.7` — compatible with all Quill versions
- Added `react-quill-new` compatibility note in README

---

## [1.0.11] - 24-05-2026
### Updated
- Vite v8.0.14 project build

---

## [1.0.10] - 05-04-2026
### Fixed
- IIFE build now works with Quill 2.x — `Quill.Module` is patched via `Quill.import('core/module')` when not available on the global

### Added
- CDN usage section in README (unpkg / jsDelivr examples)

---

## [1.0.9] - 04-04-2026
### Fixed
- Memory leaks: destroy() now properly removes all event listeners and cleans up DOM references
- Passing partial style options (handleStyles, overlayStyles, displaySizeStyles) no longer wipes out the defaults — they now merge correctly
- displaySizeStyles option was being ignored — custom styles are now applied
- XSS risk: replaced innerHTML with textContent in the size display

### Added
- TypeScript types shipped with the package — import type { ImageResizeOptions, CSSStyles, HandlePosition } from 'resize-quill-image'
- README update
- Vite v8.0.3 project build
---

## [1.0.8] - 02-02-2026
### Updated
- Vite project build
---

## [1.0.7] - 06-11-2025
### Updated
- Docs
- Project build
---
## [1.0.6] - 22-06-2025
### Fixed
- Scroll to top on image selection
---

## [1.0.5] - 22-06-2025
### Updated
- Docs with live demo link
---

## [1.0.4] - 19-06-2025
### Fixed
- Switched from CSS styles to HTML attributes for width and height

---

