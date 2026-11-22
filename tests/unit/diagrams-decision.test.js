// The decision kind: decision squares, chance circles and end triangles, rolled back to every node with the chosen
// alternative drawn heavy; and the older question form, kept as an option.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, scene } from '../../diagrams/index.js';
import { TYPE, midOf, textWidth } from '../../diagrams/scene.js';

const kind = KINDS.find((each) => each.name === 'decision');
const sample = kind.sample;
const lines = (drawn) => drawn.shapes.filter((s) => s.t === 'line');
const texts = (drawn) => drawn.shapes.filter((s) => s.t === 'text');
const shapesOf = (drawn, id) => drawn.shapes.filter((s) => s.ref === id);
const overlap = (a, b) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
const node = (id, title, fields = {}) => ({ id, title, fields });
/** A node's middle: its symbol's right edge, at the height of its branch. */
const markOf = (drawn, id) => {
  const s = shapesOf(drawn, id)[0];
  if (s.t === 'box') return { left: s.x, right: s.x + s.w, y: s.y + s.h / 2, kind: s.shape };
  return { left: s.points[0][0], right: s.points[1][0], y: s.points[0][1], kind: 'triangle' };
};
/** The text written just under a node (its rolled-back value) or just past an end (its payoff). */
const valueOf = (drawn, id) => {
  const m = markOf(drawn, id);
  return texts(drawn).find((t) => (m.kind === 'triangle' ? t.y > m.y && t.y - m.y < 8 && t.x > m.right : Math.abs(t.x - (m.left + 28)) < 0.5 && t.y > m.y))?.text;
};
/** A text's box, near enough to tell when two collide. */
const textBox = (t) => {
  const w = textWidth(t.text, t.size);
  return { x: t.anchor === 'end' ? t.x - w : t.anchor === 'middle' ? t.x - w / 2 : t.x, y: t.y - t.size * 0.8, w, h: t.size, text: t.text };
};

test('the kind declares its standard and vocabulary, and the sample shows each kind of node', () => {
  assert.match(kind.standard, /decision-analysis/);
  assert.deepEqual(kind.choices.node, ['decision', 'chance', 'end']);
  assert.deepEqual(kind.options, { form: 'analysis', goal: 'max', question: 'diamond' });
  assert.deepEqual(new Set(sample.items.map((item) => item.fields.node)), new Set(kind.choices.node));
});

test('decision nodes are squares, chance nodes circles, end nodes triangles pointing back along their branch', () => {
  const drawn = scene('decision', sample);
  for (const item of sample.items) {
    const m = markOf(drawn, item.id);
    const want = { decision: 'rect', chance: 'circle', end: 'triangle' }[item.fields.node];
    assert.equal(m.kind, want, item.id);
    if (want !== 'triangle') {
      const box = shapesOf(drawn, item.id)[0];
      assert.equal(box.w, box.h, `${item.id}: a square box`);
    }
  }
  const triangle = shapesOf(drawn, 'dt-clean').find((s) => s.closed);
  assert.ok(triangle.points[0][0] < triangle.points[1][0], 'the apex is on the left, where the branch ends');
});

test('the tree is rolled back: an end\'s payoff, a chance node\'s expected value, a decision\'s best alternative', () => {
  const drawn = scene('decision', sample);
  assert.equal(valueOf(drawn, 'dt-clean'), '100');
  assert.equal(valueOf(drawn, 'dt-hotfix'), '-60');
  assert.equal(valueOf(drawn, 'dt-today'), 'EV 52');
  assert.equal(valueOf(drawn, 'dt-patch'), 'EV 28');
  assert.equal(valueOf(drawn, 'dt-fix'), 'EV 30');
  assert.equal(valueOf(drawn, 'dt-suite'), 'EV 71.25');
  assert.equal(valueOf(drawn, 'dt-plan'), 'EV 71.25');
});

test('the chosen alternative at each decision is drawn heavy, from the decision to its node; no other branch is', () => {
  const drawn = scene('decision', sample);
  const heavy = lines(drawn).filter((line) => line.width === 4);
  assert.equal(heavy.length, 2, 'one for each decision');
  const ends = heavy.map((line) => line.points.at(-1));
  for (const [decision, chosen] of [['dt-plan', 'dt-suite'], ['dt-fix', 'dt-defer']]) {
    const [from, to] = [markOf(drawn, decision), markOf(drawn, chosen)];
    const line = heavy.find((each) => Math.abs(each.points[0][0] - from.right) < 0.5 && Math.abs(each.points[0][1] - from.y) < 0.5);
    assert.ok(line, `a heavy line out of ${decision}`);
    assert.deepEqual(line.points.at(-1), [to.left, to.y], `it ends at ${chosen}`);
  }
  assert.equal(new Set(ends.map(String)).size, 2);
});

test('probabilities stand under a chance node\'s branches, never under a decision\'s', () => {
  const items = [node('d', 'Choose', { node: 'decision' }), node('a', 'Take A', { parent: 'd', when: 'A', p: 0.5, value: 3 }), node('b', 'Take B', { parent: 'd', when: 'B', p: 0.5, value: 5 })];
  const drawn = scene('decision', { items });
  assert.ok(!texts(drawn).some((t) => t.text.startsWith('p =')), 'no probability on an alternative');
  assert.equal(valueOf(drawn, 'd'), 'EV 5');
  const sampleTexts = texts(scene('decision', sample)).map((t) => t.text);
  for (const p of ['p = 0.7', 'p = 0.3', 'p = 0.75', 'p = 0.25', 'p = 0.6', 'p = 0.4']) assert.ok(sampleTexts.includes(p), p);
});

test('with goal min the lowest alternative is chosen; probabilities that do not add up to 1 are said, in red, and nothing rolls back past them', () => {
  const items = [node('d', 'Host'), node('own', 'Spikes?', { parent: 'd', when: 'Own' }), node('calm', 'Steady', { parent: 'own', when: 'no', p: 0.7, value: 40 }),
    node('peak', 'Overload', { parent: 'own', when: 'yes', p: 0.3, value: 120 }), node('cloud', 'Bill', { parent: 'd', when: 'Cloud', value: 70 })];
  const drawn = scene('decision', { items, options: { goal: 'min' } });
  assert.equal(valueOf(drawn, 'own'), 'EV 64');
  assert.equal(valueOf(drawn, 'd'), 'EV 64');
  assert.deepEqual(lines(drawn).find((line) => line.width === 4).points.at(-1), [markOf(drawn, 'own').left, markOf(drawn, 'own').y]);
  const off = scene('decision', { items: items.map((item) => (item.id === 'calm' ? { ...item, fields: { ...item.fields, p: 0.6 } } : item)), options: { goal: 'min' } });
  const fault = texts(off).find((t) => t.text === 'Σp = 0.9');
  assert.equal(fault?.tone, 'red');
  assert.equal(valueOf(off, 'd'), 'EV ?');
  assert.ok(!lines(off).some((line) => line.width === 4), 'no alternative chosen while one is unknown');
});

test('unnamed nodes are read from the older fields: outcome or no branches is an end, branches with chances a chance node, else a decision', () => {
  const items = [node('q', 'Rain?'), node('y', 'Umbrella', { outcome: true, value: 12 }), node('n', 'Walk', { outcome: 'true', value: 4 }), node('r', 'Route'), node('r1', 'Park'), node('r2', 'Road')];
  const links = [{ from: 'q', to: 'y', label: 'yes', fields: { p: 0.25 } }, { from: 'q', to: 'n', label: 'no', fields: { p: 0.75 } }, { from: 'r', to: 'q', label: 'go' }, { from: 'r', to: 'r1' }, { from: 'r', to: 'r2' }];
  const drawn = scene('decision', { items, links });
  assert.deepEqual(['q', 'y', 'n', 'r', 'r1'].map((id) => markOf(drawn, id).kind), ['circle', 'triangle', 'triangle', 'rect', 'triangle']);
  assert.equal(valueOf(drawn, 'q'), 'EV 6', 'the links\' chances roll back');
  assert.ok(texts(drawn).some((t) => t.text === 'yes') && texts(drawn).some((t) => t.text === 'p = 0.25'), 'a branch takes the link\'s label and chance');
});

test('the tree grows left to right, and no words sit on each other, on a node, or across a line', () => {
  const drawn = scene('decision', sample);
  for (const item of sample.items.filter((each) => each.fields.parent)) assert.ok(markOf(drawn, item.id).left > markOf(drawn, item.fields.parent).right, `${item.id} stands right of its parent`);
  const words = texts(drawn).map(textBox);
  const marks = sample.items.map((item) => shapesOf(drawn, item.id)[0]).map((s) => (s.t === 'box' ? s : { x: s.points[0][0], y: s.points[1][1], w: 22, h: 24 }));
  words.forEach((a, k) => words.slice(k + 1).forEach((b) => assert.ok(!overlap(a, b), `"${a.text}" and "${b.text}" overlap`)));
  for (const a of words) for (const m of marks) assert.ok(!overlap(a, m), `"${a.text}" sits on a node`);
  for (const line of lines(drawn)) {
    line.points.slice(1).forEach(([x1, y1], k) => {
      const [x0, y0] = line.points[k];
      const run = { x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0) || 0.01, h: Math.abs(y1 - y0) || 0.01 };
      for (const a of words) assert.ok(!overlap(run, a), `a line runs across "${a.text}"`);
    });
  }
});

test('probabilities and expected values are at body size; every end stands in one column; each heavy line runs straight', () => {
  const drawn = scene('decision', sample);
  for (const t of texts(drawn).filter((one) => /^(p = |EV )/.test(one.text))) assert.equal(t.size, TYPE.text, t.text);
  const ends = sample.items.filter((item) => item.fields.node === 'end').map((item) => markOf(drawn, item.id).right);
  assert.equal(new Set(ends.map(Math.round)).size, 1, 'one column of ends');
  for (const line of lines(drawn).filter((one) => one.width === 4)) assert.ok(line.points.every(([, y]) => y === line.points[0][1]), 'no step in the heavy line');
});

test('a one-line key under the tree says what the heavy line is, for the goal; none when nothing is chosen', () => {
  const drawn = scene('decision', sample);
  const key = drawn.shapes.find((s) => s.t === 'poly' && s.width === 4);
  const words = texts(drawn).find((t) => /chosen alternative/.test(t.text));
  assert.ok(key && words && /highest EV/.test(words.text));
  assert.ok(words.y > Math.max(...sample.items.map((item) => markOf(drawn, item.id).y)), 'under the tree');
  const items = [node('d', 'Host'), node('a', 'A', { parent: 'd', value: 3 }), node('b', 'B', { parent: 'd', value: 5 })];
  assert.match(texts(scene('decision', { items, options: { goal: 'min' } })).find((t) => /chosen/.test(t.text)).text, /lowest EV/);
  const none = scene('decision', { items: [node('c', 'Chance'), node('x', 'X', { parent: 'c', p: 0.5, value: 1 }), node('y', 'Y', { parent: 'c', p: 0.4, value: 2 })] });
  assert.ok(!texts(none).some((t) => /chosen/.test(t.text)));
});

test('the question form: questions in amber diamonds (or rectangles), outcomes in green pills with their value, each branch\'s words on it', () => {
  const items = [node('t', 'Tests pass?'), node('s', 'Ship it', { parent: 't', when: 'yes', p: 0.8, outcome: true, value: 'today' }),
    node('f', 'Flaky?', { parent: 't', when: 'no', p: 0.2 }), node('r', 'Re-run', { parent: 'f', when: 'yes', outcome: true, value: 12 }), node('e', 'Escalate', { parent: 'f', when: 'no', outcome: true })];
  const drawn = scene('decision', { items, options: { form: 'questions' } });
  const box = (id) => shapesOf(drawn, id)[0];
  assert.deepEqual([box('t').shape, box('t').tone, box('f').shape], ['diamond', 'amber', 'diamond']);
  assert.deepEqual([box('s').shape, box('s').tone, box('s').sub, box('r').sub], ['pill', 'green', 'today', '12']);
  assert.deepEqual(lines(drawn).filter((line) => line.label).map((line) => line.label).sort(), ['no', 'no · p = 0.2', 'yes', 'yes · p = 0.8']);
  for (const line of lines(drawn).filter((each) => each.label)) {
    const [x, y] = midOf(line.points);
    const w = textWidth(line.label, TYPE.small) + 12;
    for (const id of ['t', 's', 'f', 'r', 'e']) assert.ok(!overlap({ x: x - w / 2, y: y - 11, w, h: 22 }, box(id)), `"${line.label}" sits on ${id}`);
  }
  assert.equal(shapesOf(scene('decision', { items, options: { form: 'questions', question: 'rect' } }), 't')[0].shape, 'rect');
});

test('the same tree always draws the same', () => {
  assert.deepEqual(scene('decision', sample), scene('decision', sample));
});
