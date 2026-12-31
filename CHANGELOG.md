# Changelog
<!-- Written by Richard Christopher, Copyright 2026 NeoTec, LLC -->

All notable changes to `cloudcanvas-lib`. Versions follow semantic versioning; this file records the migration
surface, not the commit history. Releases before 0.7.0, when these files shipped inside the `cloudcanvas`
package, are recorded in [the cloudcanvas CHANGELOG](https://github.com/CloudsEcosys/cloudcanvas/blob/main/CHANGELOG.md).

## Unreleased

### Added

- `cloudcanvas-lib/ui/base` for controls without the graph, and `cloudcanvas-lib/ui/graph` for
  loading the graph when needed. The original `cloudcanvas-lib/ui` remains synchronous.
- A matching static split with one shared module. The size report distinguishes the first
  transfer from the cost of adding the graph, without counting shared bytes twice.
- `createGraph` now accepts organic, radial, tree and network layouts, with optional
  topic styles, a selection toolbar, keyboard editing and touch controls. Select and
  arrange several topics together; layout undo and redo do not touch records.
  Structural changes stay with the host through explicit callbacks. Omitting the
  layout retains the original left-to-right graph and drop behavior.
- The interactive graph and static mind maps share branch geometry. Large maps
  draw visible topics while keeping the full tree reachable by keyboard.
- `createScopePicker` in `cloudcanvas-lib/ui`: a controlled searchable hierarchy, paged path, recents,
  removable filters, optional grouping and sorting controls, a desktop popover and a phone sheet.
- `createResults` supports optional `picked` IDs, group headings and counts. Multi-selection remains
  independent of the keyboard highlight.

### Fixed

- Live regions use the shared stylesheet rather than a style attribute forbidden by strict content policies.

With core external: cold UI 298067/82722 bytes (unchanged ceiling 306334/83469), graph +120130/38918. Splitting adds 1503/4207 bytes over the equivalent minified synchronous UI (minified/gzip).

| Standalone entry (minified/gzip bytes) | 0.9.0 | Unreleased | Change |
|---|---:|---:|---|
| `ui` | 306334/83469 | 416567/117354 | Full graph and scope picker |
| `ui/base` | — | 296512/80379 | Controls without the graph |
| `ui/graph` | — | 245084/64871 | Graph on demand |
| `diagrams` | 408660/149589 | 408804/149657 | Shared mind map geometry |
| `world` | 477920/174044 | 478066/174133 | Diagram widget uses that geometry |
| `announce` | 2610/1298 | 2465/1251 | Removed inline styles |
| `defaults` | 132581/45376 | 132434/45335 | Smaller live region |
| `sandbox` | 136733/47082 | 136586/47039 | Smaller live region |

## 0.9.0

Needs `cloudcanvas` 0.8.0: the peer range is now `>=0.8.0 <0.9.0`.

### Added

- `cloudcanvas-lib/voxels`: a layered block world drawn as lit meshes on a `gpu` root, with `mountVoxels(b, options)`
  or the `voxels` trait to draw and edit it. `createVoxelWorld` makes one of a set size; `createChunkWorld` makes an
  endless one from the caller's seeded generator, streamed around the view within a time budget. It holds no content
  of its own: types and blocks are the caller's.
- `cloudcanvas-lib/world`: board widgets from plain data (`cc-slotted`, `section`, `table`, `diagram`, `world-recipe`,
  `scene3d`, `integration`). Importing it registers nothing; `registerWorldWidgets()` or each `register<Name>()` does.
- Formats `stack`, `wall`, `columns`, `groups`, `tree`, `spiral` and `free`, beside `board`, `grid` and `chain`.
- `orbit` looks around when the camera's `pivot` is `'eye'`: across turns the board under the viewer without limit,
  along tilts it from flat toward the horizon. `middle` says what a middle-button drag does: `'orbit'` (the default, as
  before), `'pan'` or `'none'`.

## 0.8.1

### Added

- Maths in the UI kit (`cloudcanvas-lib/ui`): `renderMath(tex, { display })` returns a MathML `<math>` element, built
  through the DOM by [Temml](https://temml.org) 0.14.1 (MIT, vendored verbatim under `ui/vendor/` with its licence;
  the package keeps no runtime dependency). Temml, its sheet and its font load by `import()` on the first equation
  (`loadMath()` loads them ahead of time), so a page without maths loads none of them; until then the `<math>` holds
  the TeX as text. TeX Temml refuses shows its source in an `<merror>`. Each equation carries its TeX as `alttext`. Temml's sheet styles every `<math>` in the document, takes the kit
  sheet's nonce, and needs `data:` fonts and images where a CSP names `font-src` or `img-src`.
- `renderMarkdown` and `createMarkdownView` take `math: true`: `$x$` and `\(x\)` inline, and `$$` or `\[` alone on a
  line (to `$$` or `\]`), a line that is one `$$x$$` or `\[x\]`, or `$$x$$` inside a line, as a display equation. `\$` is a dollar, a code
  span or fenced block keeps its dollars, and "$5 and $10" stays text. Without `math` nothing changes.
- `createStickyScroll(host, { onStickChange, thresholdPx })`: a scrolling region that follows its content down until
  the reader scrolls up, with a jump-to-bottom button (`STICKY_SCROLL_LABELS`), and `createSpinner(host)`: an
  indeterminate busy indicator, a `role="status"` region named by its label.
- Bundles: `dist/cloudcanvas-temml.esm.js` (the maths engine the single-file UI kit loads beside itself) and its
  `dist/esm/math-engine-*.js` chunk; neither is part of any other bundle.

## 0.8.0

### Added

- Two entries: `cloudcanvas-lib/diagrams` (every kind of diagram, its `scene(name, input)` and the new
  `svg(name, input, title)`, the scene framed under its title as one SVG string) and `cloudcanvas-lib/diagrams/formats`
  (`board`, `grid`, `chain`, `dropOf`, `FORMATS`).
- Pins: a diagram's `options.pins` (id → `{ x, y }`) holds an item where the person left it; the pin is the
  top-left of everything drawn for the item. In tree, decision, decision analysis, workflow and PERT one pin is exact
  when the page can hold it; in workflow and PERT a pin that would push content past the top or left edge is held
  as near as the page allows; several pins at once may land short. A tree's "+n more" stub is not moved with its pinned
  item; in ERD the y holds, the box stays in its column and the column may shift; a workflow parallel bar holds the
  coordinate across its direction and follows the steps it joins along it; network takes none yet.

### Fixed

- `gpu(app)` recovers when the browser takes the GPU away. A lost WebGL2 context or WebGPU device used to stop
  a root's GPU drawing for good: its gpu blits stayed invisible proxies until the page was reloaded. A backend
  now reports the loss (`lost`, an optional promise on the `GpuBackend` contract in `plugins/gpu-scene.js`), and
  the root destroys it, starts another on a fresh canvas and sends the scene again. `controller.canvas` and
  `controller.kind` follow the backend in use; `controller.ready` is still the first one's. Three restarts within
  ten seconds are the limit: after that the blits stay proxies. A custom backend without `lost` is never restarted.

## 0.7.1

### Fixed

- The `build` script is now `build:dist`. npm prepares a git dependency that declares `build` by running a
  full `npm install` in the clone, devDependencies included; `dist/` is committed, so nothing needs preparing,
  and a package depending on this one by git no longer fails or pulls the test toolchain.
- The development checkout depends on `cloudcanvas` by git at its tag, and `.npmrc` sets `allow-git=all`:
  npm 12's `allow-git=root` refuses a git dependency declared in `package.json` during a plain `npm install`
  or `npm ci`. The only git dependencies in the tree are the CloudCanvas repositories.

## 0.7.0

The split release. `cloudcanvas-lib` is the package every CloudCanvas plugin is pulled from, one entry each,
written against the core package `cloudcanvas` (peer dependency, `>=0.7.0 <0.8.0`). The files moved here fresh,
without their history; behaviour and APIs are 0.6.0's.

### Moved here from `cloudcanvas`

| 0.6 location | 0.7 location |
|---|---|
| `addons/<name>.js` (58 modules: 36 add-ons and their internal helpers) | `plugins/<name>.js` |
| `graphics/css/*.js` (the add-ons' CSS chunks) | `plugins/css/*.js` |
| `graphics/styles.js`, `graphics/styles-css.js` | `plugins/styles.js`, `plugins/styles-css.js` |
| `ui/` (the UI kit) | `ui/` |
| `defaults.js` | `defaults.js` |

The widget kit, the components, the archetypes and the board (`forms/`, `display/`, `components/`,
`archetypes/`, `sandbox/`, `index.js`) were already this repository's and stay where they are.

### Breaking

- **Import specifiers.** Every plugin subpath moves from `cloudcanvas/<name>` to `cloudcanvas-lib/<name>`:

  | 0.6 | 0.7 |
  |---|---|
  | `cloudcanvas/<add-on>`: `drag`, `select`, `resize`, `focus`, `physics`, `connect`, `svg-state`, `cursors`, `pan`, `keyboard`, `menu`, `announce`, `observe`, `motion`, `types`, `widget`, `keyed-list`, `style`, `layout`, `edit`, `place`, `history`, `reactions`, `lazy`, `offload`, `gpu`, `orbit`, `mesh`, `svg-path`, `sprites`, `text`, `video`, `own-canvas`, `xml`, `html-canvas`, `panel` | `cloudcanvas-lib/<add-on>` |
  | `cloudcanvas/ui`, `cloudcanvas/ui/testing` | `cloudcanvas-lib/ui`, `cloudcanvas-lib/ui/testing` |
  | `cloudcanvas/lib` | `cloudcanvas-lib` |
  | `cloudcanvas/forms`, `display`, `components`, `archetypes`, `sandbox` | `cloudcanvas-lib/forms`, `display`, `components`, `archetypes`, `sandbox` |
  | `cloudcanvas/defaults`, `cloudcanvas/graphics` | `cloudcanvas-lib/defaults`, `cloudcanvas-lib/graphics` |
  | `cloudcanvas`, `cloudcanvas/core`, `/log`, `/theme`, `/primitives` | unchanged (the core) |

  The `cloudcanvas` repository's `node scripts/migrate-0.7.js <dir>` lists every moved import in a codebase with its 0.7 specifier.
- **The core is reached by package specifier only.** The add-ons import `cloudcanvas` (`blit`, `type`) and
  `cloudcanvas/kernel` (the frame, per-element state, root index, default port and spec codec), never a core
  file by path; a browser page loading the source needs an import map for `cloudcanvas` and `cloudcanvas-lib`.
- **Bundles.** `dist/` is this package's: `esm/<entry>.js` per entry with the core external,
  `cloudcanvas-lib.esm.js` (the kit) and `cloudcanvas-ui.esm.js` (the UI kit) with the core external, and
  `cloudcanvas.board.iife.js`, the self-contained board runtime a static export embeds. `cloudcanvas-graphics.esm.js`
  is no longer built; `dist/esm/graphics.js` replaces it.
