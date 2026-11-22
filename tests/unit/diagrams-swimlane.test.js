// The swimlane chart in BPMN 2.0: pools and lanes, events, gateways, tasks, artifacts, sequence and message flows.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, scene } from '../../diagrams/index.js';

const sample = KINDS.find((kind) => kind.name === 'swimlane').sample;
const drawn = scene('swimlane', sample);
const areas = drawn.shapes.filter((s) => s.t === 'area');
const lanes = areas.filter((s) => s.side === 'left' && sample.options.lanes.includes(s.ref));
const boxes = drawn.shapes.filter((s) => s.t === 'box');
const lines = drawn.shapes.filter((s) => s.t === 'line');
const polys = drawn.shapes.filter((s) => s.t === 'poly');
const boxOf = (id, shapes = boxes) => shapes.find((s) => s.ref === id);
const middle = (box) => [box.x + box.w / 2, box.y + box.h / 2];
const itemOf = (id) => sample.items.find((item) => item.id === id);

/** Whether a segment runs through a box (its edge excepted). */
const through = ([x0, y0], [x1, y1], b) => Math.max(x0, x1) > b.x + 1 && Math.min(x0, x1) < b.x + b.w - 1 && Math.max(y0, y1) > b.y + 1 && Math.min(y0, y1) < b.y + b.h - 1;
/** The closed outlines centred on a point (an event's rings, a gateway's marker). */
const ringsAt = ([cx, cy]) => polys.filter((p) => p.closed && Math.abs(p.points.reduce((s, [x]) => s + x, 0) / p.points.length - cx) < 1 && Math.abs(p.points.reduce((s, [, y]) => s + y, 0) / p.points.length - cy) < 1);

test('each step stands inside the lane it names, by height', () => {
  for (const item of sample.items.filter((one) => one.fields?.lane)) {
    const lane = lanes.find((area) => area.ref === item.fields.lane);
    const [, y] = middle(boxOf(item.id));
    assert.ok(lane && y > lane.y && y < lane.y + lane.h, `${item.id} is in lane ${item.fields.lane}`);
  }
});

test('the lanes stand in their pool, named up its band behind a line; the other pool is a black box above it', () => {
  const pool = areas.find((s) => s.title === 'Sandbox');
  assert.equal(pool.side, 'left');
  assert.deepEqual(lanes.map((lane) => lane.ref), sample.options.lanes);
  assert.deepEqual(lanes.map((lane) => lane.title), ['Coordinator: sandbox', 'Operator: builder', 'Operator: tests']);
  for (const lane of lanes) assert.ok(lane.x === 44 && lane.y >= pool.y && lane.y + lane.h <= pool.y + pool.h && lane.x + lane.w === pool.w, lane.title);
  assert.ok(lines.some((s) => s.points[0][0] === 44 && s.points[1][0] === 44 && s.points[0][1] === pool.y), 'a line sets the pool\'s name off');
  const richard = areas.find((s) => s.ref === 'cast-richard');
  assert.ok(richard && richard.side === undefined && richard.y + richard.h < pool.y, 'Richard is a black-box pool above');
});

test('an item used only as a lane or a pool is not drawn as a step', () => {
  for (const id of [...sample.options.lanes, 'cast-richard']) assert.equal(boxOf(id), undefined, id);
});

test('events are circles: start a thin line, intermediate a double line, end a thick line, a trigger\'s marker inside', () => {
  for (const id of ['sl-open', 'sl-signed', 'sl-done']) assert.equal(boxOf(id).shape, 'circle', id);
  assert.equal(ringsAt(middle(boxOf('sl-open'))).length, 0, 'a start event has one thin line');
  const signed = ringsAt(middle(boxOf('sl-signed')));
  assert.ok(signed.some((p) => p.width === 1.5 && Math.abs(Math.hypot(p.points[0][0] - middle(boxOf('sl-signed'))[0], p.points[0][1] - middle(boxOf('sl-signed'))[1]) - 16) < 0.5), 'an inner ring');
  assert.ok(ringsAt(middle(boxOf('sl-done'))).some((p) => p.width === 4.5), 'an end event\'s thick line');
  assert.ok(ringsAt(middle(boxOf('sl-late'))).some((p) => p.points.length === 24 && p.width === 1.5), 'a timer\'s clock');
});

test('gateways are diamonds with their markers: parallel +, exclusive ×, event-based a double circle round a pentagon', () => {
  const bars = (id) => polys.filter((p) => !p.closed && p.width === 4 && p.points.every(([x, y]) => Math.hypot(x - middle(boxOf(id))[0], y - middle(boxOf(id))[1]) < 18));
  for (const id of ['sl-split', 'sl-join', 'sl-pass', 'sl-wait']) assert.equal(boxOf(id).shape, 'diamond', id);
  assert.ok(bars('sl-split').some((p) => p.points[0][0] === p.points[1][0]) && bars('sl-split').some((p) => p.points[0][1] === p.points[1][1]), 'parallel: +');
  assert.ok(bars('sl-pass').length === 2 && bars('sl-pass').every((p) => p.points[0][0] !== p.points[1][0] && p.points[0][1] !== p.points[1][1]), 'exclusive: ×');
  const wait = ringsAt(middle(boxOf('sl-wait')));
  assert.equal(wait.filter((p) => p.points.length === 24).length, 2);
  assert.equal(wait.filter((p) => p.points.length === 5).length, 1);
});

test('tasks are rounded boxes; a send task carries a filled envelope in its corner', () => {
  for (const item of sample.items.filter((one) => one.fields?.lane && !one.fields.step)) assert.equal(boxOf(item.id).shape, 'round', item.id);
  const ask = boxOf('sl-ask');
  assert.ok(polys.some((p) => p.fill === 1 && p.points.every(([x, y]) => x >= ask.x && x <= ask.x + 40 && y >= ask.y && y <= ask.y + 30)), 'the send task\'s envelope');
});

test('sequence flows are solid with a filled arrowhead, at right angles, through no step and no step\'s name', () => {
  const seq = lines.filter((s) => s.ends?.[1] === 'arrow');
  const solid = sample.links.filter((link) => ![link.from, link.to].some((id) => ['cast-richard', 'sl-report', 'sl-note'].includes(id)));
  assert.equal(seq.length, solid.length);
  const names = drawn.shapes.filter((s) => s.t === 'text' && s.anchor === 'middle').map((s) => ({ x: s.x - 40, y: s.y - 12, w: 80, h: 14 }));
  for (const line of seq) {
    assert.equal(line.dash, undefined);
    for (let k = 1; k < line.points.length; k += 1) assert.ok(line.points[k][0] === line.points[k - 1][0] || line.points[k][1] === line.points[k - 1][1], 'right angles');
    for (const box of [...boxes, ...names]) for (let k = 1; k < line.points.length; k += 1) assert.ok(!through(line.points[k - 1], line.points[k], box), `a line runs through ${box.title ?? 'a name'}`);
  }
});

test('a default flow carries a slash near its start; a gateway\'s flows leave by its points', () => {
  const pass = boxOf('sl-pass');
  const fail = lines.find((s) => s.ends?.[1] === 'arrow' && s.points[0][0] === pass.x + pass.w);
  assert.ok(fail, 'the default flow leaves the right point');
  assert.ok(polys.some((p) => p.points.length === 2 && p.width === 2 && Math.hypot(p.points[0][0] - fail.points[0][0], p.points[0][1] - fail.points[0][1]) < 24), 'its slash');
  const review = lines.find((s) => s.ends?.[1] === 'arrow' && s.points.at(-1)[0] === boxOf('sl-review').x);
  assert.deepEqual(review.points[0], [pass.x + pass.w / 2, pass.y], 'the flow up to the review leaves the top point');
});

test('message flows run dashed between the pools, an open circle at the start, an open arrowhead at the end', () => {
  const msgs = lines.filter((s) => s.dash === 'dashed');
  assert.equal(msgs.length, 2);
  const richard = areas.find((s) => s.ref === 'cast-richard');
  for (const line of msgs) {
    assert.deepEqual(line.ends, ['none', 'open']);
    assert.ok(polys.some((p) => p.closed && Math.hypot(p.points[0][0] - line.points[0][0], p.points[0][1] + 5 - line.points[0][1]) < 12), 'an open circle at its start');
    assert.ok(line.points.some(([, y]) => Math.abs(y - (richard.y + richard.h)) < 11), 'it meets Richard\'s pool');
  }
});

test('the data object and the note hang under their steps, joined by dotted associations', () => {
  const [run, report] = [boxOf('sl-run'), boxOf('sl-report')];
  assert.equal(report.shape, 'note');
  assert.ok(report.y > run.y + run.h && Math.abs(middle(report)[0] - middle(run)[0]) < 1, 'the report hangs under the run');
  const dotted = lines.filter((s) => s.dash === 'dotted');
  assert.equal(dotted.length, 2);
  assert.ok(dotted.some((s) => s.ends[1] === 'open' && s.points.at(-1)[1] === report.y), 'a data association into the report');
  const note = polys.find((p) => p.ref === 'sl-note');
  assert.ok(note && note.points[1][1] > boxOf('sl-ask').y + boxOf('sl-ask').h, 'the note\'s bracket under the ask');
});

test('the words of the flows stand on plates that overlap no step and no other words', () => {
  const plates = drawn.shapes.filter((s) => s.t === 'plate');
  assert.deepEqual(plates.map((p) => p.text).sort(), sample.links.filter((link) => link.label).map((link) => link.label).sort());
  const box = (p) => ({ x: p.x - (p.text.length * 13 * 0.56 + 12) / 2, y: p.y - 11, w: p.text.length * 13 * 0.56 + 12, h: 22 });
  const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  for (const plate of plates) for (const step of boxes) assert.ok(!overlap(box(plate), step), `a label sits on ${step.title}`);
  plates.forEach((a, i) => plates.slice(i + 1).forEach((b) => assert.ok(!overlap(box(a), box(b)), 'two labels overlap')));
});

test('the gateways carry their names: above one whose flows all run to rows below it, else under it, at body size', () => {
  const names = drawn.shapes.filter((s) => s.t === 'text' && s.anchor === 'middle');
  const nameOf = (id) => names.find((s) => s.text.replace(/\n/g, ' ') === itemOf(id).title);
  for (const id of ['sl-split', 'sl-join', 'sl-wait']) assert.notEqual(itemOf(id).title, id, `${id} has a real title`);
  assert.ok(nameOf('sl-split').y < boxOf('sl-split').y, 'the split\'s name above it');
  for (const id of ['sl-join', 'sl-wait', 'sl-pass', 'sl-open']) assert.ok(nameOf(id).y > boxOf(id).y + boxOf(id).h, `${id}'s name under it`);
  assert.ok(names.every((s) => s.size === 15), 'names at body size');
  const cases = lines.find((s) => s.ends?.[1] === 'arrow' && s.points.at(-1)[0] === boxOf('sl-cases').x && s.points.at(-1)[1] === middle(boxOf('sl-cases'))[1]);
  assert.deepEqual(cases.points[0], [middle(boxOf('sl-split'))[0], boxOf('sl-split').y + boxOf('sl-split').h], 'the split\'s bottom point is free for its flow');
});

test('no two sequence flows share an arrowhead: a task\'s spread down its side, a gateway\'s at its points', () => {
  const ends = lines.filter((s) => s.ends?.[1] === 'arrow').map((s) => s.points.at(-1).join(','));
  assert.equal(new Set(ends).size, ends.length);
  const join = boxOf('sl-join');
  assert.ok(lines.some((s) => s.ends?.[1] === 'arrow' && s.points.at(-1)[0] === join.x + join.w / 2 && s.points.at(-1)[1] === join.y), 'the build comes into the join\'s top point');
});

test('a gateway\'s flow that leaves by its top point is worded at that point', () => {
  const pass = boxOf('sl-pass');
  const plate = drawn.shapes.find((s) => s.t === 'plate' && s.text === 'pass');
  assert.ok(Math.abs(plate.x - (pass.x + pass.w / 2)) < 1 && plate.y < pass.y && pass.y - plate.y < 30, 'over the top point');
});

test('between pools a link is a message flow, within one a sequence flow; a conditional flow from a task starts with a mini-diamond', () => {
  const two = scene('swimlane', {
    items: [
      { id: 'a', title: 'Ask', fields: { pool: 'Buyer' } }, { id: 'b', title: 'Answer', fields: { pool: 'Seller', lane: 'Desk' } },
      { id: 'c', title: 'Check', fields: { pool: 'Seller', lane: 'Desk' } }, { id: 'g', title: 'Which?', fields: { pool: 'Seller', lane: 'Desk', step: 'inclusive' } },
      { id: 'e', title: 'Done', fields: { pool: 'Seller', lane: 'Desk', step: 'end', trigger: 'terminate' } }
    ],
    links: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c', fields: { flow: 'conditional' } }, { from: 'c', to: 'g' }, { from: 'g', to: 'e' }]
  });
  const flows = two.shapes.filter((s) => s.t === 'line' && s.ends);
  assert.equal(flows.filter((s) => s.dash === 'dashed').length, 1, 'one message flow, Buyer to Seller');
  assert.ok(flows.some((s) => s.ends[0] === 'odiamond'), 'the conditional flow\'s mini-diamond');
  assert.ok(two.shapes.some((s) => s.t === 'poly' && s.width === 3.5), 'the inclusive gateway\'s circle');
  assert.ok(two.shapes.some((s) => s.t === 'dot' && s.r === 11), 'the terminate end\'s filled circle');
  assert.deepEqual(two.shapes.filter((s) => s.t === 'area' && s.side === 'left').map((s) => s.title).sort(), ['Buyer', 'Desk', 'Seller']);
});

test('lanes named plainly are met in order and stand for no card; a step with no lane gets one of its own', () => {
  const plain = scene('swimlane', {
    items: [
      { id: 'a', title: 'Order', fields: { lane: 'Sales' } },
      { id: 'b', title: 'Pick', fields: { lane: 'Warehouse' } },
      { id: 'c', title: 'Invoice', fields: { lane: 'Sales' } },
      { id: 'd', title: 'Audit' }
    ],
    links: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'd' }]
  });
  const bands = plain.shapes.filter((s) => s.t === 'area' && s.side === 'left');
  assert.deepEqual(bands.map((lane) => lane.title), ['Sales', 'Warehouse', 'no lane']);
  assert.ok(bands.every((lane) => lane.ref === undefined && lane.x === 0));
  assert.equal(plain.shapes.filter((s) => s.t === 'box').length, 4);
});

test('the kind declares every value it draws', () => {
  const kind = KINDS.find((one) => one.name === 'swimlane');
  for (const item of sample.items) for (const [field, value] of Object.entries(item.fields ?? {})) if (kind.choices[field]) assert.ok(kind.choices[field].includes(value), `${field}: ${value}`);
  assert.ok(itemOf('sl-wait') && kind.choices.step.includes('event-based'));
  assert.match(kind.standard, /BPMN 2\.0\.2/);
});

test('the same chart draws the same way every time', () => {
  assert.deepEqual(scene('swimlane', sample), drawn);
});
