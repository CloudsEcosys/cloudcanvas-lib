<!-- Written by Richard Christopher, Copyright 2026 NeoTec, LLC -->

# CloudCanvas library (`cloudcanvas-lib`)

Every CloudCanvas plugin, one entry each: the engine add-ons (drag, pan, panel, gpu...), the UI kit, the widget
kit, the board components, page archetypes and the board itself. Everything here is written against the core
package, [`cloudcanvas`](https://github.com/CloudsEcosys/cloudcanvas) (`blit`, `type`, the add-on kernel), and
reaches it only by package specifier (`cloudcanvas`, `cloudcanvas/kernel`, ...), which
`tests/unit/addons-boundary.test.js` enforces.

```
npm install cloudcanvas cloudcanvas-lib
```

`cloudcanvas` is a peer dependency (`>=0.8.0 <0.9.0`): one copy of the core per page, however many plugins it
imports. Coming from 0.6, the plugin subpaths move from `cloudcanvas/<name>` to `cloudcanvas-lib/<name>` and
`cloudcanvas-lib` becomes `cloudcanvas-lib` ([CHANGELOG.md](CHANGELOG.md)).

## The widget kit

| Group | Subpath | What |
|---|---|---|
| forms | `cloudcanvas-lib/forms` | button, input, checkbox, radio and radio group, toggle, slider, select (type `dropdown`) |
| display | `cloudcanvas-lib/display` | text, badge, avatar, divider, progress, spinner, alert, list |
| kit | `cloudcanvas-lib` | both groups, the kit stylesheet, `registerBaseTypes()` |
| components | `cloudcanvas-lib/components` | sticky note, task card, telemetry gauge, flow node, workspace group, media card, breadcrumb bar, chat message and composer, calendar event; `editable` and `snapToGrid` traits; `registerComponents()` |
| archetypes | `cloudcanvas-lib/archetypes` | `section` and `table` types |
| sandbox | `cloudcanvas-lib/sandbox` | `createBoard`, save format v2 (`serializeBoard` / `deserializeBoard`, v1 migrated on load), persistence and auto-save, the static-site export and its runtime bundle |
| coerce | `cloudcanvas-lib/coerce` | `asText`, `toNumber`: the kit's value coercion |

Every widget is a `widget()` (`cloudcanvas-lib/widget`): a type whose contents live under its own key and render
through `bind` and `render`. Each has a factory taking the parent blit:

```js
import { createBoard } from 'cloudcanvas-lib/sandbox';
import { createButton, createProgress, registerBaseTypes } from 'cloudcanvas-lib';
import { setContent } from 'cloudcanvas-lib/widget';

registerBaseTypes();
const app = createBoard('#app');
const save = createButton(app, { x: 40, y: 40, label: 'Save', variant: 'primary', drag: true });
const bar = createProgress(app, { x: 40, y: 100, value: 20, label: 'Upload' });
save.el.addEventListener('click', () => setContent(bar, 'value', 100));
```

Three properties hold across the kit:

- **Native controls first.** A button is a `<button>`, a field an `<input>`, a bar a `<progress>`: keyboard
  operation, form semantics and the accessibility tree come from the platform.
- **Fully tokenized.** Every themable value is a `var(--cc-*, <dark default>)` read, so a page that defines
  nothing still looks designed, and `LIB_LIGHT_THEME` (or any token set) re-skins it on one host.
- **Text by default.** Contents render as text; a URL goes through `safeUrl`; markup reaches the DOM only
  through the engine's declared sinks ([the core's SECURITY.md](https://github.com/CloudsEcosys/cloudcanvas/blob/main/SECURITY.md)).

## Interactive graph

Import `createGraph` from `cloudcanvas-lib/ui`. Without a layout it retains the left-to-right tree and
`onDropOn` behavior. Supplying a layout enables visual editing; dragging a topic **only moves its
position**, even over another topic. A connection is a separate request through the handle or Connect.
The graph never mutates or stores records, grants access, or interprets application actions.

```js
const model = {
  label: 'Launch', layout: 'organic', centerLabel: 'Workspace',
  nodes: [{ id: 'a', label: 'Explore' }, { id: 'b', label: 'Prototypes', status: 'Ready' }],
  edges: [{ from: 'a', to: 'b', kind: 'parent' }]
};
const update = patch => graph.update(Object.assign(model, patch));
const graph = createGraph(host, {
  onLayout: (layout, orientation) => update({ layout, orientation }),
  onAppearance: appearance => update({ appearance }),
  onNodeStyle: (id, style) => update({ nodeStyles: { ...model.nodeStyles, [id]: style } }),
  onSelection: (selectedIds, selectedId) => update({ selectedIds, selectedId })
});
update({});
```

- Layouts: `organic`, `radial`, `tree` (orientation `horizontal` or `vertical`), `network`. Multiple roots
  can share an inert center. Each id has one topic; extra parents remain edges. Pass only authorized
  nodes and edges (`parent`, `related`, `depends-on`). To fold, return the visible projection on `onToggle`.
- Supply `placements` as an id → `{x,y}` object in world units; `onArrange(placements, layout)` returns
  the new arrangement. Keep one per layout. Scope the host's viewport, folds and placements privately;
  change `sessionKey` on account or workspace change to clear local interaction history.
- `appearance`: optional `theme` (auto, dark, light), `palette` (color strings), `shape` (plain, round, box,
  ellipse), `connector` (curve, line, elbow), `density` (compact, detail). Nodes may include `width`,
  `height`, `priority`, `tone`, `time`, `icon`, `shape`, `emphasis`. With `onNodeStyle`, supply private
  `nodeStyles` by id; the callback returns a shape/icon/emphasis override or null to reset.
- `onSelection(ids, primary)` reports user choices. For a host-owned tray, send `selectedId` with
  `actions: [{id,label,disabled?}]`; `onAction(topicId,actionId,{x,y})` requests the selected operation.
  More, Shift+F10, touch hold and context click use `onMenu`. Omit callbacks for unavailable actions.
  Set `capabilities` on the model or individual nodes to disable `create`, `sibling`, `connect`, `rename`
  or `delete` with false; set model `capabilities.arrange` false to disable arrangement.
- Insert/+ requests a child, Shift+Enter a sibling via `onCreate(id,'child'|'sibling')`. F2 opens rename;
  `onRename(id,text)` may return false or reject to keep the draft. Escape cancels and Tab leaves.
  Ctrl/Command-click toggles topics. Alt+arrows move the selection. Ctrl/Command+Z and Shift+Z
  (with Ctrl/Command held) affect only this layout while the tree has focus.
- `query` can be paired with explicit boolean `node.match` for host-side metadata results. F3 / Shift+F3
  step between matches. To own the search field, supply `externalSearch: true` and `onSearchFocus`.
- `graph.can(command, id?)` checks availability. `graph.command(command, argument?)` accepts `pan`, `box`,
  `lasso`, `selectAll`, `clear`, `fitSelection`, `fitBranch`, `child`, `sibling`, `connect`, `rename`, `delete`,
  `undo`, `redo`, `arrange`, `balance`, `reset`, `align` (left/center/right/top/middle/bottom), and
  `distribute` (horizontal/vertical). `graph.fit()` frames the map. Call `graph.destroy()` on unmount.

## The add-ons

One subpath each; an add-on imported but unused bundles to nothing (`sideEffects` allowlist). Sizes are
gzipped: what importing that subpath alone costs, the core code it reaches included.

| Subpath | What it adds | gz |
|---|---|---|
| `cloudcanvas-lib/drag` | press past 3px moves the blit; a grip for chromeless controls | 2.0 KB |
| `cloudcanvas-lib/select` | `is-selected`, the `select` event, `setSelected` | 1.2 KB |
| `cloudcanvas-lib/resize` | edge and corner handles, min/max, `resize:*` events | 3.2 KB |
| `cloudcanvas-lib/focus` | a zoom target: framing on click, `focus:change` | 1.4 KB |
| `cloudcanvas-lib/physics` | velocity and damping, stepped in the frame | 1.0 KB |
| `cloudcanvas-lib/connect` | edge-routed SVG connectors between blits | 3.4 KB |
| `cloudcanvas-lib/svg-state` | named SVG states with animated transitions, 3D tilt | 4.8 KB |
| `cloudcanvas-lib/cursors` | focus reticle, selection ring and brackets in the overlay | 4.4 KB |
| `cloudcanvas-lib/pan` | root camera gestures: drag, wheel, trackpad, pinch | 2.8 KB |
| `cloudcanvas-lib/keyboard` | the root as one tab stop; arrows pan, rove, Enter/Space act | 2.4 KB |
| `cloudcanvas-lib/menu` | the root's right-click menu: items by value or a registry, flyouts | 4.7 KB |
| `cloudcanvas-lib/announce` | a polite live region for focus, edits and root changes | 1.2 KB |
| `cloudcanvas-lib/observe` | markup added later becomes blits | 8.4 KB |
| `cloudcanvas-lib/motion` | an easing camera: `view()` flies, reduced motion respected | 2.9 KB |
| `cloudcanvas-lib/types` | display widgets: `card`, `media`, `vector-pointer`, `raw` | 13.7 KB |
| `cloudcanvas-lib/widget` | `widget({name, html, keys, bind, render})`: a type that renders its contents | 9.2 KB |
| `cloudcanvas-lib/keyed-list` | the one keyed list reconciler the add-ons and widgets render lists with | 0.6 KB |
| `cloudcanvas-lib/style` | whitelisted per-blit appearance overrides | 1.6 KB |
| `cloudcanvas-lib/layout` | `layout: row \| column \| grid \| free`, `gap`, scope wells sized to children | 4.1 KB |
| `cloudcanvas-lib/edit` | the edit lock: renders defer while a field has the caret | 0.5 KB |
| `cloudcanvas-lib/place` | free-spot search, `move` (reparent in place), `hit` | 9.3 KB |
| `cloudcanvas-lib/history` | `go` / `back` / `forward` / `reset` over promoted views, `breadcrumb` | 8.7 KB |
| `cloudcanvas-lib/reactions` | "when A emits X, run action Y on B", saved with the board | 12.6 KB |
| `cloudcanvas-lib/lazy` | children loaded on demand from a provider | 0.7 KB |
| `cloudcanvas-lib/offload` | off-screen blits parked out of the DOM, state kept | 1.5 KB |
| `cloudcanvas-lib/gpu` | blits drawn on the GPU (WebGPU, else WebGL2), elements kept as hit proxies; the backend loads on demand (WebGL2 +3.8 KB, WebGPU +4.7 KB); `punch` opens an `over` canvas for DOM blits | 6.7 KB |
| `cloudcanvas-lib/orbit` | Alt + drag turns the camera in 3D, Alt + wheel moves the viewer; an eye pivot looks around; `middle` sets the middle button to orbit, pan or nothing | 1.3 KB |
| `cloudcanvas-lib/mesh` | lit box, plane and sphere on the GPU, fitted to the blit, turned by `rotate` | 1.3 KB |
| `cloudcanvas-lib/svg-path` | SVG path data filled and stroked as GPU triangles, sharp at any zoom; an inline `<svg>` without a GPU | 8.5 KB |
| `cloudcanvas-lib/sprites` | sheets, frames and animations: one texture per sheet, the CSS background as fallback | 2.5 KB |
| `cloudcanvas-lib/text` | GPU text, re-rastered per zoom bucket; the element keeps the text | 2.1 KB |
| `cloudcanvas-lib/video` | a playing video as a blit, re-uploaded per video frame | 1.6 KB |
| `cloudcanvas-lib/own-canvas` | `ownCanvas(b, draw)`: a blit you draw with Canvas2D | 1.3 KB |
| `cloudcanvas-lib/xml` | `fromXml(parent, source)`: blits from XML, checked whole before anything is built | 1.7 KB |
| `cloudcanvas-lib/html-canvas` | a blit's live HTML drawn by the GPU, where the browser has HTML-in-Canvas (behind a flag today) | 1.1 KB |
| `cloudcanvas-lib/panel` | regions over a host that float, attach to an edge, open as a modal, fill the host, fold away and share a frame as tabs | 24.1 KB |
| `cloudcanvas-lib/defaults` | every DOM add-on named at once, for markup-first pages (the GPU and content add-ons are imported on their own) | 44.3 KB |

`cloudcanvas-lib/graphics` (the board's CSS, or every add-on's at once, 7.0 KB) holds the add-ons' CSS chunks; the
theme, tokens and primitives they read are the core's (`cloudcanvas/theme`, `cloudcanvas/tokens`, `cloudcanvas/primitives`).

## The UI kit

| Subpath | What | gz |
|---|---|---|
| `cloudcanvas-lib/ui` | synchronous DOM controls: each `create<Name>(host, callbacks)` returns `{ update(model), destroy() }`, themed through `--cc-*` tokens; markdown, with maths (`renderMath`, MathML by the vendored [Temml](https://temml.org), MIT) loaded on the first equation (+72.2 KB) | 114.6 KB |
| `cloudcanvas-lib/ui/base` | all controls except the graph; includes the scope picker, calendar, timeline and Kanban | 78.5 KB |
| `cloudcanvas-lib/ui/graph` | `createGraph`, `GRAPH_LABELS` and `layoutGraph`; includes the common styles when loaded alone | 63.4 KB |
| `cloudcanvas-lib/ui/testing` | the kit's minimal Node document (`installDocument`, `makeNode`) for testing kit controls | 2.2 KB |
| `cloudcanvas-lib/sandbox/testing` | the save format's internals for tests (`readDocument`, `LOADER_FUNCTIONS`, `NODE_KEYS`, `V1_NODES_KEY`) | - |
| `cloudcanvas-lib/diagrams` | twenty kinds of diagram (org chart, workflow, decision tree, ERD, network, Gantt, PERT, charts...) as pure data: `KINDS` says what each reads, `scene(name, input)` lays one out, `svg(name, input, title)` draws it framed as one SVG string | 146.1 KB |
| `cloudcanvas-lib/diagrams/formats` | where the members of a set go (`stack`, `wall`, `columns`, `board`, `groups`, `grid`, `chain`, `tree`, `spiral`, `free`, catalogued in `FORMATS`) and what a drop there means (`dropOf`) | 2.3 KB |
| `cloudcanvas-lib/world` | board widgets from plain data: slotted cards, sections, tables with totals, any diagram, a dataset laid out by a format, a parametric 3D scene and an integration card; `registerWorldWidgets()` defines them all | 170.1 KB |
| `cloudcanvas-lib/voxels` | a layered block world on the GPU, of a set size or endless ([below](#voxels)) | 7.7 KB |

**Pins** (`cloudcanvas-lib/diagrams`). The pin is the top-left of the bounding box of everything drawn for the item
(its shapes, not its words). In tree, decision, decision analysis, workflow and PERT one pin is exact when the page
can hold it; in workflow and PERT a pin that would push content past the top or left edge is held as near as the
page allows. With several pins at once, most land exactly and a few may land short (about 1% of trials in
workflow). A pinned workflow step can take its part over another part; the pin wins. A tree's "+n more" stub is not
moved with its pinned item. In ERD a pin holds the box's y; the box stays in its column, and the column may shift.
A workflow parallel bar holds the coordinate across its direction and follows the steps it joins along it (dir
down: its y holds, its x follows; dir right: its x holds, its y follows). A pin on a workflow annotation is ignored.
Network takes no pins yet. With pins a workflow or PERT diagram is drawn 1 to 4 times, without pins once.

### Scope picker

`createScopePicker(host, callbacks)` from `cloudcanvas-lib/ui` combines a hierarchy, recent choices and
independent multi-select filters. A host supplies the data and answers requests with `update(model)`.
The control owns its open state, disclosures, search draft and focus. It also has `open()`, `close()`
and `destroy()`. For example, with a container named `host`:

```js
import { createScopePicker } from 'cloudcanvas-lib/ui';

const path = ['Archive', 'Prints', 'Maps', 'Coast', 'North', 'Harbor'].map((label, i) => ({ id: String(i), label }));
const tree = path.reduceRight((children, item) => [{ ...item, children }], []);
const media = [{ id: 'ink', label: 'Ink', count: 9 }, { id: 'paper', label: 'Paper', count: 0 }];
let model = { tree, trail: path, recents: [path.at(-1)], chips: [], groups: [{ id: 'media', label: 'Media', items: media }] };
const show = (changes) => { model = { ...model, ...changes }; picker.update(model); };
const remove = (id) => show({ chips: model.chips.filter((item) => item.id !== id) });
const picker = createScopePicker(host, {
  onPick(id) {
    const index = path.findIndex((step) => step.id === id);
    if (index >= 0) return show({ trail: path.slice(0, index + 1) });
    const item = media.find((entry) => entry.id === id);
    if (model.chips.includes(item)) remove(id);
    else show({ chips: [...model.chips, item] });
  },
  onRemove: remove,
  onQuery: (query) => show({ query }),
  onClear: () => show({ trail: [], chips: [], query: '' })
});
picker.update(model);
```

- Items have `id`, `label`, optional `count`, `description`, `selected` and, in the tree, `children`. Use unique
  nonempty string IDs across the tree and choices, one per occurrence even for a shared item under two parents.
  New branches start open. The last `trail` step is the current location; thin steps reveal ancestors in pairs.
- Supply `recents` newest first (three shown) and `chips` oldest first (two shown until expanded). The optional
  `query` has its own chip: removing it requests `onQuery('')`. The field searches available choices, including
  closed branches. Arrows and Enter pick a hit; **Search content** requests a query, even without a hit.
- `label` names the trigger and panel. To offer independent grouping and sorting, provide `groupOptions`
  and `sortOptions` as items, `groupBy` and `sortBy` as IDs, and `onGroup(id)` and `onSort(id)`. Choosing
  **None** reports `null`. Ordering, filtering host records and persistence remain the host's.

## Voxels

`cloudcanvas-lib/voxels` is a layered block world on the board's own 3D plane. Level `n` is the canvas plane raised
`n` cells; each level is a square grid of blocks of named types. The blocks draw as lit meshes on a `gpu` root's
`gpu` port, so the root's camera pans, zooms, tilts (orbit) and turns them like everything else, and the GPU
sorts depth. No outside engine, and no content of its own: types and blocks are the caller's.

```js
import { createVoxelWorld, setBlock, mountVoxels, voxelData, voxelWorldFrom } from 'cloudcanvas-lib/voxels';

const world = createVoxelWorld({ size: 32, levels: 12, types: { stone: { color: '#7d8794' }, water: { color: '#3d8fd1', alpha: 0.7 } } });
setBlock(world, 0, 4, 4, 'stone');
const b = app.blit({ x: 0, y: 0, w: 640, h: 640, port: 'gpu' });
const view = mountVoxels(b, { world, level: 2, others: 'faded', onChange: (edit) => save(edit), onView: (state) => show(state) });
view.step(1); view.rotate(1); view.setType('water'); view.place(3, 5, 5); view.remove(3, 5, 5);
save(voxelData(view.world)); view.load(voxelWorldFrom(saved));
```

- **World** (`world.js`): `createVoxelWorld({size, levels, types})`, `setBlock(world, level, x, y, type | null)`
  (returns `{changed, previous}`), `blockAt`, `setVoxelType`, `blocksOf`; the plain form `voxelData(world)` /
  `voxelWorldFrom(data)` is `{size, levels, types, blocks: [[level, x, y, type], ...]}`.
- **View** (`mount.js`): `mountVoxels(b, {world, level, others, turn, type, edit, vary, color, onChange, onView})`.
  A click places the current type on the active level, a right-click or Shift + click empties the cell; Alt,
  Ctrl and Meta presses are the board's. `others` draws the levels above the active one `faded`, `hidden` or
  `shown`. The controller: `step`, `setLevel`, `setOthers`, `rotate` (quarter turns), `setType`, `place`,
  `remove`, `load`, `redraw`, `destroy`. The `voxels` trait does the same from a spec and sends `cc-voxels`
  events; `voxelsOf(el)` is its controller.
- **Geometry** (`geometry.js`): `voxelMeshParts` and `levelPlaneParts` (the parts `gpuContent` draws: only
  faces nothing hides, one mesh per type and tone), `voxelFaces`, `turnCell` / `unturnCell`.
- **Picking** (`pick.js`): `unprojectAt(camera, sx, sy, hostRect, z)` (the camera's `unproject`, on a plane
  raised `z` px) and `cellUnder`.

## Bundles

`npm run build:dist` writes `dist/`: `esm/<entry>.js` for every entry above (shared code in `esm/chunk-*.js`, the
core imported by specifier, so a page needs an import map for `cloudcanvas`), `cloudcanvas-lib.esm.js` (the kit)
and `cloudcanvas-ui.esm.js` (the UI kit), both with the core external, `cloudcanvas-temml.esm.js`, the maths
engine the UI kit loads from beside itself on the first equation, and `cloudcanvas.board.iife.js`, the
self-contained board runtime a static export loads from `file://`.

For a graph only some visitors open, import `cloudcanvas-lib/ui/base` up front and
`await import('cloudcanvas-lib/ui/graph')` on first use. On a static host, serve
`cloudcanvas-ui-base.esm.js` and `cloudcanvas-ui-graph.esm.js` beside their common
`cloudcanvas-ui-shared.esm.js` and the lazy maths engine. Keep the core imports
(`cloudcanvas/kernel` and `cloudcanvas/log`) mapped to one installation. The two
entry sizes above are standalone; `npm run size` also reports the incremental transfer.

No import injects CSS. For a nonce policy, call the base's `injectUiStyles(document, { nonce })`
before mounting controls: the graph and maths reuse that nonce. The graph can also start
alone via `injectGraphStyles`. For a separate stylesheet concatenate the base's `UI_CSS`
and the graph's `GRAPH_CSS`, or use the full entry's combined `UI_CSS`.

## Repositories

CloudCanvas is four repositories, each with one concern. Clone them side by side.

| Repository | Concern | Depends on |
|---|---|---|
| [cloudcanvas](https://github.com/CloudsEcosys/cloudcanvas) | The core: `blit`, `type`, the add-on kernel, theme, tokens and primitives | nothing |
| [cloudcanvas-lib](https://github.com/CloudsEcosys/cloudcanvas-lib) | Every plugin, one entry each: the add-ons (drag, pan, panel, gpu...), the UI kit, the widgets and the board | `cloudcanvas` |
| [cloudcanvas-site](https://github.com/CloudsEcosys/cloudcanvas-site) (private) | The showcase site and sandbox builder | `cloudcanvas`, `cloudcanvas-lib` |
| [cloudcanvas-mcp](https://github.com/CloudsEcosys/cloudcanvas-mcp) (private) | The MCP server, sync hub and web client | `cloudcanvas`, `cloudcanvas-lib` |

## License

MIT. Written by Richard Christopher, NeoTec, LLC.
