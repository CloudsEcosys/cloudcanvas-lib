// The workflow kind: each step in its ISO 5807 symbol, links in their line symbols, annotations beside their step, and no line through a step.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, scene } from '../../diagrams/index.js';
import { TYPE, midOf, textWidth } from '../../diagrams/scene.js';

const kind = KINDS.find((each) => each.name === 'workflow');
const sample = kind.sample;
/** The sample without its key: the checks on routing look only at the flowchart. */
const bare = { ...sample, options: { key: false } };
const lines = (drawn) => drawn.shapes.filter((s) => s.t === 'line');
const flows = (drawn) => lines(drawn).filter((line) => line.dash !== 'dashed' || line.ends[1] === 'arrow');
const spanOf = (s) => {
  if (s.points) return { x: Math.min(...s.points.map((p) => p[0])), y: Math.min(...s.points.map((p) => p[1])), x1: Math.max(...s.points.map((p) => p[0])), y1: Math.max(...s.points.map((p) => p[1])) };
  if (s.t === 'dot') return { x: s.x - s.r, y: s.y - s.r, x1: s.x + s.r, y1: s.y + s.r };
  return { x: s.x, y: s.y, x1: s.x + s.w, y1: s.y + s.h };
};
/** Each step's extent: every shape that stands for it, taken together. */
const steps = (drawn) => {
  const all = new Map();
  for (const s of drawn.shapes.filter((one) => one.ref)) {
    const [b, had] = [spanOf(s), all.get(s.ref)];
    all.set(s.ref, had ? { x: Math.min(had.x, b.x), y: Math.min(had.y, b.y), x1: Math.max(had.x1, b.x1), y1: Math.max(had.y1, b.y1) } : b);
  }
  return [...all].map(([ref, b]) => ({ ref, x: b.x, y: b.y, w: b.x1 - b.x, h: b.y1 - b.y }));
};
const stepOf = (drawn, id) => steps(drawn).find((b) => b.ref === id);
const shapesOf = (drawn, id) => drawn.shapes.filter((s) => s.ref === id);
const on = ([x, y], b) => x >= b.x - 1 && x <= b.x + b.w + 1 && y >= b.y - 1 && y <= b.y + b.h + 1;
const overlap = (a, b) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
const segment = ([x0, y0], [x1, y1]) => ({ x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0) || 0.01, h: Math.abs(y1 - y0) || 0.01 });
const flow = (pairs) => pairs.map(([from, to, label, line]) => ({ from, to, ...(label ? { label } : {}), ...(line ? { fields: { line } } : {}) }));

/** A busy flow: a branch that merges, a skip past three ranks, loops from the middle, a loop on one step, a way out. */
const busy = {
  items: ['s:start', 'a:io', 'b:process', 'c:decision', 'd:process', 'e:process', 'f:decision', 'g:data', 'h:end']
    .map((each) => ({ id: each.split(':')[0], title: `Step ${each}`, fields: { step: each.split(':')[1] } })),
  links: flow([['s', 'a'], ['a', 'b'], ['b', 'c'], ['c', 'd', 'yes'], ['c', 'e', 'no'], ['d', 'f'], ['e', 'f'], ['a', 'f', 'skip'], ['f', 'g', 'yes'],
    ['f', 'b', 'no'], ['g', 'h'], ['e', 'a', 'retry'], ['d', 'd', 'again'], ['c', 'h', 'quit']])
};

/** Every line enters no step: only its first run may cross its own step's edge, its last its target's. Flow lines run at right angles. */
function assertClear(drawn, name) {
  const all = steps(drawn);
  for (const line of lines(drawn)) {
    const [first, last] = [all.find((b) => on(line.points[0], b)), all.find((b) => on(line.points.at(-1), b))];
    assert.ok(first && last, `${name}: a line starts and ends on a step`);
    line.points.slice(1).forEach((p, k) => {
      const q = line.points[k];
      if (line.corner !== 0) assert.ok(Math.abs(p[0] - q[0]) < 0.01 || Math.abs(p[1] - q[1]) < 0.01, `${name}: a run at right angles`);
      const allowed = (b) => (k === 0 && b === first) || (k === line.points.length - 2 && b === last);
      for (const b of all) if (!allowed(b)) assert.ok(!overlap(segment(q, p), b), `${name}: the line ${line.label ?? ''} from ${first.ref} runs through ${b.ref}`);
    });
  }
}

/** No words on a plate sit on a step, and no two plates sit on each other. */
function assertPlates(drawn, name) {
  const plate = (x, y, text) => ({ x: x - (textWidth(text, TYPE.small) + 12) / 2, y: y - 11, w: textWidth(text, TYPE.small) + 12, h: 22, label: text });
  const plates = [...lines(drawn).filter((line) => line.label).map((line) => plate(...midOf(line.points), line.label)),
    ...drawn.shapes.filter((s) => s.t === 'plate').map((s) => plate(s.x, s.y, s.text))];
  for (const p of plates) for (const b of steps(drawn)) assert.ok(!overlap(p, b), `${name}: the words "${p.label}" sit on ${b.ref}`);
  plates.forEach((p, k) => plates.slice(k + 1).forEach((q) => assert.ok(!overlap(p, q), `${name}: "${p.label}" and "${q.label}" overlap`)));
}

/** No two steps overlap. */
function assertApart(drawn, name) {
  const all = steps(drawn);
  all.forEach((a, k) => all.slice(k + 1).forEach((b) => assert.ok(!overlap(a, b), `${name}: ${a.ref} and ${b.ref} overlap`)));
}

test('the kind declares its standard and its whole vocabulary, and draws every step it names', () => {
  assert.match(kind.standard, /ISO 5807/);
  assert.deepEqual(kind.choices.line, ['flow', 'alternative', 'control', 'comm']);
  const iso = ['start', 'end', 'process', 'predefined', 'manual', 'preparation', 'decision', 'parallel', 'loop', 'loop-end', 'io', 'manual-input',
    'display', 'doc', 'docs', 'data', 'internal', 'sequential', 'direct', 'card', 'paper-tape', 'connector', 'annotation', 'ellipsis', 'offpage', 'delay'];
  assert.deepEqual([...kind.choices.step].sort(), [...iso].sort());
  const items = kind.choices.step.filter((step) => step !== 'annotation').map((step, k) => ({ id: `s${k}`, title: `Step ${k}`, fields: { step } }));
  const drawn = scene('workflow', { items, links: items.slice(1).map((item, k) => ({ from: items[k].id, to: item.id })) });
  for (const item of items) assert.ok(shapesOf(drawn, item.id).length, `${item.fields.step} is drawn`);
  for (const step of new Set(sample.items.map((item) => item.fields.step))) assert.ok(kind.choices.step.includes(step), step);
  assert.deepEqual(new Set(sample.items.map((item) => item.fields.step)), new Set(kind.choices.step), 'the sample shows every symbol');
});

test('each step is drawn in its ISO 5807 symbol, a process when it names none', () => {
  const steps0 = { start: 'pill', end: 'pill', process: 'rect', decision: 'diamond', io: 'parallelogram', doc: 'doc', preparation: 'hexagon', predefined: 'rect', '': 'rect', odd: 'rect' };
  const items = Object.keys(steps0).map((step, k) => ({ id: `s${k}`, title: `Step ${k}`, fields: step ? { step } : {} }));
  const drawn = scene('workflow', { items, links: items.slice(1).map((item, k) => ({ from: items[k].id, to: item.id })), options: { key: false } });
  Object.values(steps0).forEach((shape, k) => assert.equal(shapesOf(drawn, `s${k}`).find((s) => s.t === 'box').shape, shape, Object.keys(steps0)[k] || '(none)'));
  const predefined = drawn.shapes.filter((s) => s.t === 'poly' && !s.ref);
  assert.equal(predefined.length, 2, 'a predefined process has its two inner sides');
  for (const side of predefined) assert.equal(side.points[0][0], side.points[1][0], 'each runs top to bottom');
});

test('a symbol with no box shape is its outline, its words in a box inside it whose edge is not drawn', () => {
  for (const step of ['data', 'display', 'manual', 'manual-input', 'card', 'paper-tape', 'loop', 'loop-end', 'offpage', 'delay', 'direct', 'sequential', 'connector']) {
    const drawn = scene('workflow', { items: [{ id: 'x', title: 'A step', fields: { step } }] });
    const [fill, outline, ...rest] = shapesOf(drawn, 'x');
    assert.deepEqual([fill.t, fill.fill, outline.t, outline.closed], ['poly', 1, 'poly', true], step);
    const inner = rest.find((s) => s.t === 'box');
    assert.equal(inner.title, 'A step', step);
    assert.equal(inner.tone, fill.tone, `${step}: the words' box is edged in the fill's own colour`);
    const out = spanOf(outline);
    assert.ok(inner.x > out.x && inner.y > out.y && inner.x + inner.w < out.x1 && inner.y + inner.h < out.y1, `${step}: the words sit inside the outline`);
  }
});

test('a data symbol drawn as overlapping copies: docs, or any data symbol with multiple; only the front one carries the words', () => {
  const items = [{ id: 'a', title: 'Reports', fields: { step: 'docs' } }, { id: 'b', title: 'Files', fields: { step: 'data', multiple: 2 } }, { id: 'c', title: 'Run', fields: { step: 'process', multiple: 3 } }];
  const drawn = scene('workflow', { items, links: flow([['a', 'b'], ['b', 'c']]) });
  const copies = (id) => shapesOf(drawn, id).filter((s) => (s.t === 'box' && s.shape === 'doc') || (s.t === 'poly' && s.closed));
  assert.equal(copies('a').length, 3);
  assert.equal(copies('b').length, 2);
  assert.equal(shapesOf(drawn, 'c').length, 1, 'a process is never shown as copies');
  assert.deepEqual(shapesOf(drawn, 'a').filter((s) => s.title).map((s) => s.title), ['Reports']);
});

test('the sample: every link drawn in its line symbol; a decision\'s words on its branches, which leave from its corners', () => {
  const drawn = scene('workflow', bare);
  assert.equal(flows(drawn).length, sample.links.length);
  const plates = drawn.shapes.filter((s) => s.t === 'plate').map((s) => s.text);
  assert.deepEqual([...lines(drawn).filter((line) => line.label).map((line) => line.label), ...plates].sort(), ['call', 'no', 'no', 'webhook', 'yes', 'yes']);
  const bolt = lines(drawn).find((line) => line.corner === 0);
  assert.ok(bolt.points.some(([x, y], k) => k > 0 && Math.abs(x - bolt.points[k - 1][0]) > 0.01 && Math.abs(y - bolt.points[k - 1][1]) > 0.01), 'the communication link zigzags');
  assert.equal(lines(drawn).filter((line) => line.dash === 'dashed').length, 2, 'the alternative line and the annotation\'s');
  const tests = stepOf(drawn, 'wf-tests');
  const corners = lines(drawn).filter((line) => on(line.points[0], tests)).map((line) => line.points[0]);
  assert.deepEqual(corners.map(([x, y]) => [Math.round(x), Math.round(y)]).sort(), [[tests.x, tests.y + tests.h / 2], [tests.x + tests.w, tests.y + tests.h / 2]].map(([x, y]) => [Math.round(x), Math.round(y)]).sort());
});

test('the sample names each operation in its symbol, the role under it (ISO 5807 4.1.4), and both loop-limit halves alike (3.2.2.6)', () => {
  const drawn = scene('workflow', bare);
  const words = (id) => { const box = shapesOf(drawn, id).find((s) => s.t === 'box' && s.title); return [box.title, box.sub]; };
  assert.deepEqual(words('wf-build'), ['Build the change', 'Engineer: builder']);
  assert.deepEqual(words('wf-review'), ['Review the change', 'Engineer: tests']);
  const halves = sample.items.filter((item) => ['loop', 'loop-end'].includes(item.fields.step));
  assert.equal(halves.length, 2);
  assert.equal(halves[0].title, halves[1].title, 'one name for the loop');
});

/** The plate nearest a point, and how far it is. */
const nearest = (drawn, [x, y]) => drawn.shapes.filter((s) => s.t === 'plate').map((s) => ({ s, d: Math.hypot(s.x - x, s.y - y) })).sort((p, q) => p.d - q.d)[0];

test('a decision\'s words stand where its branch leaves the diamond, not along the line', () => {
  for (const dir of ['down', 'right']) {
    const drawn = scene('workflow', { ...bare, options: { dir, key: false } });
    const starts = ['wf-tests', 'wf-clean'].flatMap((id) => lines(drawn).filter((line) => on(line.points[0], stepOf(drawn, id))).map((line) => line.points[0]));
    assert.equal(starts.length, 4);
    for (const start of starts) assert.ok(nearest(drawn, start).d < 90, `${dir}: "${nearest(drawn, start).s.text}" is near the branch's start`);
  }
});

test('no line of the sample crosses another (ISO 5807 4.2.2), top down and left to right', () => {
  const runs = (pts) => pts.slice(1).map((p, k) => [pts[k], p]);
  const inside = (v, a, b) => v > Math.min(a, b) + 1 && v < Math.max(a, b) - 1;
  const across = ([[x0, y0], [x1, y1]], [[u0, v0], [u1, v1]]) => Math.abs(y0 - y1) < 0.5 && Math.abs(u0 - u1) < 0.5 && inside(u0, x0, x1) && inside(y0, v0, v1);
  for (const dir of ['down', 'right']) {
    const all = lines(scene('workflow', { ...sample, options: { dir, key: false } })).filter((line) => line.corner !== 0);
    all.forEach((a, k) => all.slice(k + 1).forEach((b) => runs(a.points).forEach((r) => runs(b.points).forEach((q) => assert.ok(!across(r, q) && !across(q, r), `${dir}: two lines cross`)))));
  }
});

test('a control transfer carries an open triangle pointing the way control passes', () => {
  const drawn = scene('workflow', { items: [{ id: 'a', title: 'Caller' }, { id: 'b', title: 'Called', fields: { step: 'predefined' } }], links: flow([['a', 'b', 'call', 'control']]), options: { key: false } });
  const [fill, edge] = drawn.shapes.filter((s) => s.t === 'poly' && !s.ref && s.points.length === 3);
  assert.ok(fill && edge && edge.closed, 'the triangle, filled and edged');
  const tip = edge.points[0];
  assert.ok(tip[1] > Math.max(edge.points[1][1], edge.points[2][1]), 'top down, it points down');
});

test('an annotation stands beside its step, joined by a dashed line, and the steps beside it make room', () => {
  const items = [{ id: 'a', title: 'Begin', fields: { step: 'start' } }, { id: 'b', title: 'Left' }, { id: 'c', title: 'Right' }, { id: 'n', title: 'Why the left one comes first', fields: { step: 'annotation', on: 'b' } }];
  for (const dir of ['down', 'right']) {
    const drawn = scene('workflow', { items, links: flow([['a', 'b'], ['a', 'c']]), options: { dir, key: false } });
    const [b, note] = [stepOf(drawn, 'b'), stepOf(drawn, 'n')];
    const dashed = lines(drawn).find((line) => line.dash === 'dashed');
    assert.ok(on(dashed.points[0], b) && on(dashed.points.at(-1), note), `${dir}: the dashed line runs from the step to the note`);
    assert.deepEqual(dashed.ends, ['none', 'none']);
    assert.ok(dir === 'down' ? note.x > b.x + b.w : note.y > b.y + b.h, `${dir}: the note stands past its step`);
    assert.ok(drawn.shapes.some((s) => s.t === 'text' && s.text.replace(/\n/g, ' ') === 'Why the left one comes first'));
    assertApart(drawn, `note ${dir}`);
    assertClear(drawn, `note ${dir}`);
  }
});

test('a connector pair splits a flow into parts, each laid out on its own, side by side', () => {
  const drawn = scene('workflow', bare);
  const part = (ids) => ids.map((id) => stepOf(drawn, id));
  const [first, second] = [part(['wf-brief', 'wf-build', 'wf-to-a']), part(['wf-from-a', 'wf-split', 'wf-done'])];
  assert.ok(Math.min(...second.map((b) => b.x)) > Math.max(...first.map((b) => b.x + b.w)), 'the second part stands right of the first');
  assert.ok(Math.abs(stepOf(drawn, 'wf-brief').y - stepOf(drawn, 'wf-from-a').y) < 12, 'both start at the top');
});

test('a parallel-mode bar reaches across the steps it joins, each line meeting it straight across', () => {
  const drawn = scene('workflow', bare);
  const bar = stepOf(drawn, 'wf-split');
  for (const id of ['wf-record', 'wf-notes', 'wf-audit']) {
    const line = flows(drawn).find((each) => on(each.points.at(-1), stepOf(drawn, id)));
    assert.equal(line.points.length, 2, `${id}: one straight run`);
    assert.ok(on(line.points[0], bar), `${id}: from the bar`);
  }
});

test('no arrow runs into an ellipsis, and the flow goes on out of it', () => {
  const drawn = scene('workflow', bare);
  const dots = stepOf(drawn, 'wf-more');
  assert.deepEqual(flows(drawn).find((line) => on(line.points.at(-1), dots)).ends, ['none', 'none']);
  assert.deepEqual(flows(drawn).find((line) => on(line.points[0], dots)).ends, ['none', 'arrow']);
});

test('a loop runs around the outside of the steps, never through one', () => {
  const drawn = scene('workflow', bare);
  const builder = stepOf(drawn, 'wf-build');
  const loops = flows(drawn).filter((line) => on(line.points.at(-1), builder) && !on(line.points[0], stepOf(drawn, 'wf-each')));
  assert.equal(loops.length, 2);
  for (const loop of loops) assert.ok(loop.points.some(([x]) => x < builder.x - 40 || x > builder.x + builder.w + 40), 'the loop passes outside the steps');
  assertClear(drawn, 'sample');
});

test('a parallel-mode bar\'s name stands over its middle on the side with one line, clear of that line; dots are large enough to see', () => {
  const drawn = scene('workflow', bare);
  const bar = stepOf(drawn, 'wf-split');
  const name = drawn.shapes.find((s) => s.t === 'text' && s.text === 'Record and release');
  assert.ok(name.x > bar.x && name.x < bar.x + bar.w / 2 + 60 && name.y < bar.y + 6, 'over the bar, by its middle');
  assert.equal(name.size, TYPE.text);
  assert.ok(!name.muted);
  const into = flows(drawn).find((line) => on(line.points.at(-1), bar));
  assert.ok(name.anchor !== 'start' || name.x > into.points.at(-1)[0], 'past the line that comes in');
  assert.ok(drawn.shapes.filter((s) => s.t === 'dot' && s.ref === 'wf-more').every((dot) => dot.r >= 4));
  const join = scene('workflow', { items: ['a', 'b', 'j', 'e'].map((id) => ({ id, title: id === 'j' ? 'Both done' : id, fields: { step: id === 'j' ? 'parallel' : 'process' } })), links: flow([['a', 'j'], ['b', 'j'], ['j', 'e']]), options: { key: false } });
  assert.ok(join.shapes.find((s) => s.text === 'Both done').y > stepOf(join, 'j').y + 6, 'a join\'s name stands under it');
});

test('the key lists each symbol used once, by its ISO 5807 name, marks those outside the standard, and fits under the shorter part', () => {
  const [drawn, plain] = [scene('workflow', sample), scene('workflow', bare)];
  const area = drawn.shapes.find((s) => s.t === 'area' && s.title === 'Key');
  const names = drawn.shapes.filter((s) => s.t === 'text' && s.x > area.x && s.y > area.y && s.y < area.y + area.h).map((s) => s.text);
  assert.equal(names.filter((name) => name === 'Terminator').length, 1);
  assert.equal(names.filter((name) => name === 'Loop limit').length, 1);
  for (const name of ['Off-page connector *', 'Delay *', '* common practice, outside ISO 5807', 'Alternative', 'Control transfer', 'Communication link', 'Documents, multiple']) assert.ok(names.includes(name), name);
  assert.equal(names.length, 28, '24 step symbols, 3 line symbols and the footnote');
  assert.ok(area.x >= stepOf(drawn, 'wf-from-a').x - 400 && area.y > stepOf(drawn, 'wf-done').y, 'under the second part');
  assert.ok(drawn.h <= plain.h, 'the drawing is no taller for it');
  assert.ok(!plain.shapes.some((s) => s.t === 'area'), 'key: false draws none');
  const small = scene('workflow', { items: [{ id: 'a', title: 'Go', fields: { step: 'start' } }, { id: 'b', title: 'Stop', fields: { step: 'end' } }], links: flow([['a', 'b']]) });
  assert.deepEqual(small.shapes.filter((s) => s.t === 'text').map((s) => s.text), ['Terminator'], 'one entry for both terminators, no footnote');
});

test('busy flows and the sample, top down and left to right: no line through a step, no words on a step or each other, no steps overlapping', () => {
  for (const dir of ['down', 'right']) {
    for (const [name, input] of [['busy', busy], ['sample', sample]]) {
      const drawn = scene('workflow', { ...input, options: { dir, key: false } });
      assertClear(drawn, `${name} ${dir}`);
      assertPlates(drawn, `${name} ${dir}`);
      assertApart(drawn, `${name} ${dir}`);
    }
  }
  assert.equal(flows(scene('workflow', { ...busy, options: { key: false } })).length, busy.links.length);
});

test('left to right, the ranks run across: each forward link\'s step stands past the one before it', () => {
  const drawn = scene('workflow', { ...sample, options: { dir: 'right' } });
  const x = (id) => stepOf(drawn, id).x;
  assert.ok(x('wf-brief') < x('wf-read') && x('wf-read') < x('wf-build') && x('wf-build') < x('wf-tests') && x('wf-wait') < x('wf-board'));
});

test('the same flow always draws the same', () => {
  assert.deepEqual(scene('workflow', busy), scene('workflow', busy));
  assert.deepEqual(scene('workflow', sample), scene('workflow', sample));
});
