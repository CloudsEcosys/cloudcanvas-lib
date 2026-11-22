/**
 * Organizational chart: who reports to whom, top down (or to the right). The worked example of a kind
 * (`../index.mjs` says what a kind is): a `draw(input)` that answers a scene, the fields it reads, its options, and a
 * sample. Held to the common org chart convention (there is no formal standard): see `standard` below.
 *
 * Each item is a person or a position: its card's title is the name, `role` the job title under it, `headcount`
 * the people in all of its part of the chart. `parent` names the one it reports to on a solid line (else the solid
 * links, from the one above to the one below); `dotted` (or a link marked dotted) one it also reports to on a dotted
 * line, its words at that end. `post: 'staff'` stands an assistant or staff position to the side of its manager's
 * line; `status: 'vacant'` draws a dashed box saying so over its name; `shares` names the one whose position it
 * shares (co-heads, a job share): side by side between a bar over them, where the line from above ends, and a bar
 * under them, where their reports' line leaves. A `dept` on a position frames it and everything under it as one
 * department. The key under the chart names every line, box tone and mark it uses.
 */
import { TYPE } from '../scene.js';
import { sceneOf } from '../layout.js';
import { ORG_SPACE, orgContext, orgFrames, orgHead, orgHeadBefore, orgMeasure, orgPlace, orgPlaceHead, orgPlaceStaff, orgReal, orgRows, orgSub, orgUnits, orgVacant } from './org-layout.js';
import { ORG_KEY, orgAlong, orgCost, orgCrosses, orgDotted, orgDottedPairs, orgFrameShapes, orgGaps, orgBeyond, orgKeep, orgKeyMark, orgLegend, orgPlateAt, orgRoutes, orgRuns, orgSamples } from './org-lines.js';

/** A position's tone: the top amber, one with anyone under it blue, the rest grey. */
export function orgTone(ctx, id) {
  const head = ctx.headOf(id);
  const unit = ctx.units.get(head);
  return ctx.roots.includes(head) ? 'amber' : unit.line.length + unit.staff.length ? 'blue' : 'grey';
}

/** Each position's box, in the scene's x and y: a vacant one dashed, saying so over its name. */
export function orgBoxes(ctx, boxes) {
  return [...boxes].map(([id, box]) => {
    const item = ctx.byId.get(id);
    const vacant = orgVacant(item) ? { dash: 'dashed', over: 'vacant' } : {};
    return { t: 'box', ...box, shape: 'round', title: item.title, sub: orgSub(item), tone: orgTone(ctx, id), ref: item.card ? id : undefined, ...vacant };
  });
}

/** What the chart uses that its key explains: each tone of box, a dotted line, a staff, vacant or shared post, a department. */
export function orgUsed(ctx, items, dotted, frames) {
  const units = [...ctx.units.values()];
  const tones = new Set([...ctx.at.keys()].map((id) => orgTone(ctx, id)));
  return {
    solid: true, dotted: dotted.some((s) => s.t === 'line'), staff: units.some((unit) => unit.staff.length > 0),
    amber: tones.has('amber'), blue: tones.has('blue'), grey: tones.has('grey'), vacant: items.some(orgVacant),
    shared: units.some((unit) => unit.members.length > 1), dept: frames.length > 0
  };
}

/** The chart: each unit laid out under the one over it, framed by department, solid and dotted lines, the key under it. */
export function drawOrg(input) {
  const { items, links, options } = input;
  const dir = options.dir === 'right' ? 'right' : 'down';
  const ctx = orgContext(orgUnits(items, links), dir);
  orgFrames(ctx);
  let start = 0;
  for (const root of ctx.roots) {
    const block = orgMeasure(root, ctx);
    orgPlace(root, start + block.lo, 0, ctx);
    start += block.lo + block.hi + ORG_SPACE.gap;
  }
  const boxes = new Map([...ctx.at].map(([id, box]) => [id, orgReal(box, dir)]));
  const frames = ctx.frameAt.map((frame) => ({ ...orgReal(frame, dir), dept: frame.dept }));
  const solid = ctx.lines.map((line) => ({ t: 'line', points: line.points.map((p) => orgReal(p, dir)), corner: 0, ...(line.width ? { width: line.width } : {}) }));
  const dotted = orgDotted(orgDottedPairs(items, links, ctx.byId), boxes, orgKeep(boxes, frames, solid));
  const framed = frames.flatMap(({ dept, ...box }, k) => orgFrameShapes(box, dept, [1, 4, 3, 0, 5][k % 5]));
  const shapes = [...framed, ...solid, ...dotted, ...orgBoxes(ctx, boxes)];
  const all = [...boxes.values(), ...frames];
  const reach = dotted.flatMap((s) => (s.points ?? [[s.x, s.y + 13]]).map(([, y]) => y));
  const [bottom, wide] = [Math.max(...all.map((box) => box.y + box.h), ...reach), Math.max(...all.map((box) => box.x + box.w))];
  return sceneOf([...shapes, ...(options.legend === false ? [] : orgLegend(orgUsed(ctx, items, dotted, frames), bottom + 30, wide))], TYPE.text);
}

export const FUNCTIONS = [
  orgHead, orgUnits, orgSub, orgVacant, orgContext, orgFrames, orgRows, orgHeadBefore, orgMeasure, orgPlaceHead, orgPlaceStaff, orgPlace, orgReal,
  orgDottedPairs, orgSamples, orgRuns, orgAlong, orgCrosses, orgKeep, orgCost, orgGaps, orgBeyond, orgRoutes, orgDotted, orgPlateAt, orgFrameShapes, orgKeyMark, orgLegend,
  orgTone, orgBoxes, orgUsed, drawOrg
];

export const CONSTANTS = { ORG_SPACE, ORG_KEY };

export const KINDS = [{
  name: 'org', title: 'Organizational chart', area: 'hierarchies',
  about: 'who reports to whom, top down: each item names the one it reports to; dotted lines, staff, shared and vacant positions, departments',
  standard: 'The common org chart convention (no formal standard): solid lines for direct reporting, dotted for indirect or matrix '
    + 'reporting; assistants and staff positions to the side of their manager\'s line (as Visio\'s Assistant shape); a vacant '
    + 'position as a dashed box saying "vacant"; co-heads and job shares side by side on one position; a name, a title and '
    + 'optionally a headcount per box; departments framed; a key to the lines, box colours and marks used.',
  fields: {
    parent: 'the id of the item this one reports to (a solid line)',
    role: 'the job title, under the name',
    headcount: 'how many people its part of the chart holds, itself and everyone under it (a number): "n people in all", under the title',
    dept: 'the department this position heads: it and everything under it are framed and named as one',
    post: 'line: in the chain of command; staff: an assistant or staff position, to the side of its manager\'s line',
    status: 'filled, or vacant: a dashed box saying "vacant" over its name',
    shares: 'the id of the item whose position this one shares (co-heads, a job share): side by side between a bar over and a bar under them, reports under both',
    dotted: 'the id of an item this one also reports to, indirectly (a dotted line)'
  },
  linkFields: { line: 'solid: a direct report, from the one above to the one below (when no item names a parent); dotted: an indirect or matrix report, from the one it is also reported to, its label on the line at that end' },
  choices: { post: ['line', 'staff'], status: ['filled', 'vacant'], line: ['solid', 'dotted'] },
  options: { dir: 'down', legend: true },
  draw: drawOrg,
  sample: {
    title: 'How the work is held',
    items: [
      { id: 'cast-richard', title: 'Richard', fields: { role: 'sign-off' } },
      { id: 'cast-prime', title: 'Prime', fields: { parent: 'cast-richard', role: 'the system' } },
      { id: 'org-omni', title: 'Omni', fields: { parent: 'cast-prime', role: 'relay, roles', post: 'staff' } },
      { id: 'cast-gov-a', title: 'Governor: demo', fields: { parent: 'cast-prime', role: 'PRS gates', headcount: 5, dept: 'Demo' } },
      { id: 'cast-gov-b', title: 'Governor: lib', fields: { parent: 'cast-prime', role: 'PRS gates', headcount: 4, dept: 'Library' } },
      { id: 'org-gov-c', title: 'Governor: graphics', fields: { shares: 'cast-gov-b', role: 'PRS gates (shared)' } },
      { id: 'cast-coord-a', title: 'Coordinator: sandbox', fields: { parent: 'cast-gov-a', role: 'roadmap, PDL' } },
      { id: 'cast-coord-b', title: 'Coordinator: site', fields: { parent: 'cast-gov-a', role: 'roadmap, PDL' } },
      { id: 'cast-coord-c', title: 'Coordinator: renderer', fields: { parent: 'cast-gov-b', role: 'roadmap, PDL' } },
      { id: 'cast-op-a', title: 'Operator: builder', fields: { parent: 'cast-coord-a', role: 'the work' } },
      { id: 'cast-op-b', title: 'Operator: tests', fields: { parent: 'cast-coord-a', role: 'the work' } },
      { id: 'org-op-docs', title: 'Operator: docs', fields: { parent: 'cast-coord-b', role: 'the work', status: 'vacant' } },
      { id: 'cast-op-c', title: 'Operator: shaders', fields: { parent: 'cast-coord-c', role: 'the work' } }
    ],
    links: [{ from: 'cast-coord-c', to: 'cast-op-b', label: 'shader tests', fields: { line: 'dotted' } }],
    options: {}
  }
}];
