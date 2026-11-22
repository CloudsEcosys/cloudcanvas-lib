/**
 * The diagram library: every kind there is, and the one bundle that carries all of it into the page.
 *
 * WHAT A KIND IS (each file in `kinds/` exports `KINDS`, `FUNCTIONS` and `CONSTANTS`, one kind to a file; `kinds/org.mjs` is one):
 *   {
 *     name: 'org',                    a short id, unique: what a diagram on the board says it is
 *     title: 'Organizational chart',  what the person reads
 *     area: 'hierarchies',            which kinds it sits with
 *     about: '…',                     one line: what it shows, and how the items map to it
 *     standard: 'ISO 5807 …',         the standard it is held to, or the convention named where there is none
 *     fields: { parent: '…' },        the per-item fields it reads, each with a line on what it means
 *     linkFields: { rel: '…' },       the per-link fields it reads (a relation, a cardinality, a pin …)
 *     choices: { step: ['start', …] } every field (item or link) and option whose values are a fixed set, with the
 *                                     set: its symbols, part kinds, relation kinds, views. One place per kind, for Omni
 *                                     and an editor
 *     options: { dir: 'down' },       the diagram-wide options it takes, at their defaults
 *     draw: drawOrg,                  draw(input) → scene: input as `draw.mjs` describes, scene as `scene.mjs` does
 *     sample: { title, items, links, options }   one small, plausible example: the test world is built from it
 *   }
 *
 * THE RULES FOR CODE IN A KIND FILE (the page carries it as text in one closure, `bundleSource()`):
 * - Every function is a top-level `export function name(…) {…}` listed in the file's `FUNCTIONS`; it may call any
 *   function of `scene.mjs`, `layout.mjs`, `draw.mjs`, its own file and another kind's file by name, through
 *   imports. A helper two kinds need is imported from where it is, never copied.
 * - Names are unique across the whole library: give a file's helpers its kind's prefix (`wfLanes`, `axesTicks`).
 * - A module-level value a function uses is in the file's `CONSTANTS` (data only, JSON). Nothing else from outside:
 *   no other imports, no `Math.random`, no `Date.now`, no DOM. The same input always draws the same scene.
 * `tests/diagrams.test.mjs` draws every sample through the bundle as the page will and checks it is the same.
 */
import * as draw from './draw.js';
import * as axes from './kinds/axes.js';
import * as bar from './kinds/bar.js';
import * as block from './kinds/block.js';
import * as circuit from './kinds/circuit.js';
import * as decision from './kinds/decision.js';
import * as erd from './kinds/erd.js';
import * as gantt from './kinds/gantt.js';
import * as lineKind from './kinds/line.js';
import * as mindmap from './kinds/mindmap.js';
import * as network from './kinds/network.js';
import * as org from './kinds/org.js';
import * as pert from './kinds/pert.js';
import * as pid from './kinds/pid.js';
import * as pie from './kinds/pie.js';
import * as plot3d from './kinds/plot3d.js';
import * as route from './kinds/route.js';
import * as scatter from './kinds/scatter.js';
import * as swimlane from './kinds/swimlane.js';
import * as treeKind from './kinds/tree.js';
import * as umlClass from './kinds/uml-class.js';
import * as umlSequence from './kinds/uml-sequence.js';
import * as wire from './kinds/wire.js';
import * as workflow from './kinds/workflow.js';
import * as layout from './layout.js';
import * as sceneModule from './scene.js';
import { SYMBOLS } from './symbols.js';

/** Each kind's own file, in the order the test world shows them; `axes`, `route` and `wire` hold only what several kinds share. */
const AREAS = [org, workflow, decision, swimlane, block, route, circuit, pid, wire, umlClass, umlSequence, erd, network, mindmap, treeKind, gantt, pert, axes, bar, lineKind, scatter, pie, plot3d];

/** Every kind, in the order the test world shows them. */
export const KINDS = AREAS.flatMap((area) => area.KINDS);

/** Each kind's draw, by its function's name. */
export const DRAWS = Object.fromEntries(KINDS.map((kind) => [kind.draw.name, kind.draw]));

/** A kind's data as the page keeps it: everything but its sample, its draw named instead of carried. */
export const kindData = (kind) => ({
  name: kind.name, title: kind.title, area: kind.area, about: kind.about, standard: kind.standard ?? '', fields: kind.fields, linkFields: kind.linkFields ?? {},
  choices: kind.choices ?? {}, options: kind.options, draw: kind.draw.name
});

/** A diagram's scene, in Node as in the page. */
export function scene(name, input) {
  return draw.drawScene(KINDS.map(kindData), DRAWS, name, input);
}

/** A diagram as one SVG element: its scene in the frame, under its title. */
export function svg(name, input, title) {
  return sceneModule.svgOf(draw.framed(scene(name, input), title));
}

/** Every function the library carries, from the base and every kind file. */
export function functionsOf() {
  const base = [sceneModule, layout, draw].flatMap((module) => Object.values(module).filter((value) => typeof value === 'function'));
  return [...base, ...AREAS.flatMap((area) => area.FUNCTIONS)];
}

/** Every value the library carries: the base's, and each kind file's own. */
export function constantsOf() {
  const own = AREAS.reduce((all, area) => ({ ...all, ...(area.CONSTANTS ?? {}) }), {});
  return { TONES: sceneModule.TONES, TYPE: sceneModule.TYPE, SYMBOLS, ...own, KINDS: KINDS.map(kindData) };
}
