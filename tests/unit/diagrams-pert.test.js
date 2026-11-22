// The pert kind: activity on node by the precedence diagramming method (FS, SS, FF, SF with lag and lead), the
// forward and backward pass, three-point estimates, and the critical path drawn red with its expected length and σ.
import assert from 'node:assert/strict';
import test from 'node:test';
import { drawScene } from '../../diagrams/draw.js';
import { KINDS, pertEstimate, pertPass } from '../../diagrams/kinds/pert.js';
import { pertCriticalPath, pertEarliest, pertLatest } from '../../diagrams/kinds/pert-pass.js';
import { TYPE } from '../../diagrams/scene.js';

const kind = KINDS.find((one) => one.name === 'pert');
const scene = (input) => drawScene([{ ...kind, draw: kind.draw.name }], { [kind.draw.name]: kind.draw }, 'pert', input);
const sample = kind.sample;
const drawn = scene(sample);
const boxOf = (s, id) => s.shapes.find((one) => one.t === 'box' && one.ref === id);
const lines = (s) => s.shapes.filter((one) => one.t === 'line' && one.ends?.[1] === 'arrow');
const inside = (s, box) => s.x > box.x && s.x < box.x + box.w && s.y > box.y && s.y < box.y + box.h;
const samePoint = ([x, y], [u, v]) => x === u && y === v;
const overlap = (a, b) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
const card = (items) => items.map((item) => ({ ...item, card: true }));
const captionOf = (s) => {
  const below = Math.max(...s.shapes.filter((one) => one.t === 'box').map((one) => one.y + one.h));
  return s.shapes.filter((one) => one.t === 'text' && one.y > below && !one.muted).map((one) => one.text).join(' ');
};

test('each relation type\'s pass matches the worked examples of PMI practice (Mosaic, Basic CPM Calculations)', () => {
  // The paper counts days (an activity on day 5 starts at its beginning: 4 periods in); EF and LF are ends of days.
  const a = (es, dur) => ({ es: es - 1, ef: es - 1 + dur });
  assert.equal(pertEarliest({ type: 'FS', lag: 0 }, a(5, 3), 4) + 1, 8, 'FS: B starts on day 8');
  assert.equal(pertEarliest({ type: 'FS', lag: 2 }, a(5, 3), 4) + 1, 10, 'FS +2: day 10');
  assert.equal(pertEarliest({ type: 'SS', lag: 2 }, a(7, 3), 4) + 1, 9, 'SS +2: day 9');
  assert.equal(pertEarliest({ type: 'FF', lag: 0 }, a(9, 7), 6) + 6, 15, 'FF: B finishes on day 15');
  assert.equal(pertEarliest({ type: 'FF', lag: 2 }, a(9, 7), 6) + 6, 17, 'FF +2: day 17');
  assert.equal(pertEarliest({ type: 'SF', lag: 2 }, a(20, 3), 3) + 3, 21, 'SF +2: B finishes on day 21');
  assert.equal(pertLatest({ type: 'FS', lag: 2 }, { ls: 10 }, 3), 8, 'FS +2: B late on day 11 → A late finish day 8');
  assert.equal(pertLatest({ type: 'SS', lag: 2 }, { ls: 9 }, 3) - 3 + 1, 8, 'SS +2: A late start day 8');
  assert.equal(pertLatest({ type: 'FF', lag: 2 }, { lf: 20 }, 7), 18, 'FF +2: A late finish day 18');
  assert.equal(pertLatest({ type: 'SF', lag: 2 }, { lf: 22 }, 3) - 3 + 1, 21, 'SF +2: A late start day 21');
});

// ES, EF, LS, LF and slack for the sample, worked by hand: tE = (O + 4M + P) / 6 where it has estimates;
// data FS −1 (a lead), UI SS +2 after design, tests FF +1 after UI, the old service SF from the launch.
const HAND = {
  'pt-scope': [0, 3, 0, 3, 0], 'pt-design': [3, 8.5, 3, 8.5, 0], 'pt-data': [2, 6, 4.5, 8.5, 2.5], 'pt-build': [8.5, 17, 8.5, 17, 0],
  'pt-ui': [5, 11.5, 14, 20.5, 9], 'pt-docs': [8.5, 11.5, 16.5, 19.5, 8], 'pt-security': [6, 9, 18.5, 21.5, 12.5], 'pt-test': [17, 21.5, 17, 21.5, 0],
  'pt-train': [11.5, 13.5, 19.5, 21.5, 8], 'pt-launch': [21.5, 22.5, 21.5, 22.5, 0], 'pt-legacy': [19.5, 21.5, 20.5, 22.5, 1]
};
const CRITICAL = ['pt-scope', 'pt-design', 'pt-build', 'pt-test', 'pt-launch'];

test('the forward and backward pass over FS, SS, FF and SF relations with lags and leads give the numbers worked by hand', () => {
  const pass = pertPass(card(sample.items), sample.links);
  assert.equal(pass.end, 22.5);
  for (const [id, [es, ef, ls, lf, slack]] of Object.entries(HAND)) {
    const t = pass.times.get(id);
    assert.deepEqual([t.es, t.ef, t.ls, t.lf, t.slack], [es, ef, ls, lf, slack], id);
    assert.equal(t.critical, slack === 0, id);
  }
});

test('three-point estimates: tE = (O + 4M + P) / 6 and σ² = ((P − O) / 6)², shown in the node; plain days still work', () => {
  assert.deepEqual(pertEstimate({ fields: { optimistic: 3, likely: 5, pessimistic: 10 } }), { te: 5.5, variance: 1.361111, three: [3, 5, 10] });
  assert.deepEqual(pertEstimate({ fields: { days: 4, optimistic: 3 } }), { te: 4, variance: 0, three: null }, 'all three, or the days');
  const design = boxOf(drawn, 'pt-design');
  const under = drawn.shapes.find((s) => s.t === 'text' && s.text === 'O 3 · M 5 · P 10 · σ² 1.36');
  assert.ok(under && inside(under, design) && under.size >= TYPE.text, 'the estimates under the name, at text size');
  assert.ok(drawn.shapes.some((s) => s.t === 'text' && s.text === 'tE' && inside(s, design)));
  const scope = boxOf(drawn, 'pt-scope');
  assert.ok(!drawn.shapes.some((s) => s.t === 'text' && /^O /.test(s.text) && inside(s, scope)) && drawn.shapes.some((s) => s.t === 'text' && s.text === 'Dur' && inside(s, scope)));
});

test('each node shows ES, duration and EF over its name, LS, slack and LF under it', () => {
  for (const item of sample.items) {
    const box = boxOf(drawn, item.id);
    const cells = drawn.shapes.filter((s) => s.t === 'text' && inside(s, box) && s.anchor === 'end');
    assert.ok(cells.every((s) => s.size >= TYPE.title), `${item.id}: its numbers read at the far zoom`);
    const [top, bottom] = [cells.filter((s) => s.y < box.y + box.h / 2), cells.filter((s) => s.y > box.y + box.h / 2)].map((row) => row.sort((a, b) => a.x - b.x).map((s) => Number(s.text)));
    const [es, ef, ls, lf, slack] = HAND[item.id];
    assert.deepEqual(top, [es, pertEstimate(item).te, ef], `${item.id} top`);
    assert.deepEqual(bottom, [ls, slack, lf], `${item.id} bottom`);
  }
});

test('the critical path is red and thick, its nodes red, and named under the chart with its expected length and σ', () => {
  for (const item of sample.items) assert.equal(boxOf(drawn, item.id).tone, CRITICAL.includes(item.id) ? 'red' : 'blue', item.id);
  const red = lines(drawn).filter((s) => s.tone === 'red');
  assert.equal(red.length, CRITICAL.length - 1);
  assert.ok(red.every((s) => s.width > 3) && lines(drawn).filter((s) => s.tone !== 'red').every((s) => s.width <= 2));
  const caption = captionOf(drawn);
  // σ² on the path: design (7/6)², build (7/6)², tests (5/6)² = 3.4167; σ = 1.85.
  assert.match(caption, /expected 22\.5 days, σ 1\.85 days: Scope the release → Design the API → Build the service → Integration tests → Launch/);
  assert.ok(drawn.shapes.some((s) => s.t === 'text' && /an activity given in days has σ² 0/.test(s.text)), 'the note says how σ is counted for days');
});

test('where the critical path forks, the chain with the most variance is named, and said to be one of several', () => {
  const items = [{ id: 's', title: 'S', fields: { days: 1 } }, { id: 'p', title: 'Steady', fields: { optimistic: 4, likely: 5, pessimistic: 6 } }, { id: 'q', title: 'Risky', fields: { optimistic: 2, likely: 5, pessimistic: 8 } }];
  const links = [{ from: 's', to: 'p' }, { from: 's', to: 'q' }];
  const pass = pertPass(items, links);
  const path = pertCriticalPath(pass, (id) => pertEstimate(items.find((item) => item.id === id)).variance);
  assert.deepEqual([path.ids, path.whole], [['s', 'q'], false]);
  assert.match(captionOf(scene({ items, links })), /σ 1 days \(one of several, the most uncertain\): S → Risky/);
});

test('each relation leaves the side of its type and enters the side of its type, with its type and lag on a plate', () => {
  const side = (box, right) => (right ? box.x + box.w : box.x);
  for (const link of sample.links) {
    const type = link.fields?.type ?? 'FS';
    const [p, q] = [boxOf(drawn, link.from), boxOf(drawn, link.to)];
    const [outRight, inLeft] = [type[0] === 'F', type[1] === 'S'];
    const line = lines(drawn).find((s) => s.points[0][0] === side(p, outRight) && s.points[0][1] > p.y && s.points[0][1] < p.y + p.h && s.points.at(-1)[0] === side(q, !inLeft) && s.points.at(-1)[1] > q.y && s.points.at(-1)[1] < q.y + q.h);
    assert.ok(line, `${link.from} → ${link.to} (${type})`);
  }
  assert.deepEqual(drawn.shapes.filter((s) => s.t === 'plate').map((s) => s.text).sort(), ['FF +1', 'FS −1', 'SF', 'SS +2']);
});

test('laid out left to right by rank, and no line or plate through a box', () => {
  const boxes = sample.items.map((item) => boxOf(drawn, item.id));
  for (const link of sample.links) assert.ok(boxOf(drawn, link.to).x > boxOf(drawn, link.from).x + boxOf(drawn, link.from).w, `${link.to} stands right of ${link.from}`);
  for (const line of lines(drawn)) {
    for (const [[x0, y0], [x1, y1]] of line.points.slice(1).map((p, k) => [line.points[k], p])) {
      const run = { x: Math.min(x0, x1) + 1, y: Math.min(y0, y1), w: Math.max(0.01, Math.abs(x1 - x0) - 2), h: Math.max(0.01, Math.abs(y1 - y0)) };
      for (const box of boxes) assert.ok(!overlap(run, box), `a run ${x0},${y0} → ${x1},${y1} goes through ${box.ref}`);
    }
  }
  for (const plate of drawn.shapes.filter((s) => s.t === 'plate')) for (const box of boxes) assert.ok(!overlap({ x: plate.x - 20, y: plate.y - 11, w: 40, h: 22 }, box), `${plate.text} on ${box.ref}`);
});

test('plain durations: the classic pass is unchanged, a loop is left out, and a start day other than 0 shifts every number', () => {
  const items = [['a', 3], ['b', 5], ['c', 4], ['d', 8]].map(([id, days]) => ({ id, title: id, fields: { days } }));
  const pass = pertPass(items, [{ from: 'a', to: 'b' }, { from: 'a', to: 'c' }, { from: 'b', to: 'd' }, { from: 'c', to: 'd' }]);
  assert.deepEqual(['a', 'b', 'c', 'd'].map((id) => pass.times.get(id).slack), [0, 0, 1, 0]);
  assert.equal(pass.end, 16);
  const two = [{ id: 'a', title: 'A', fields: { days: 2 } }, { id: 'b', title: 'B', fields: { days: 3 } }];
  const looped = pertPass(two, [{ from: 'a', to: 'b' }, { from: 'b', to: 'a' }]);
  assert.deepEqual([looped.times.get('b').es, looped.end], [2, 5]);
  const later = pertPass(two, [{ from: 'a', to: 'b' }], 1);
  assert.deepEqual([later.times.get('a').es, later.times.get('b').ef, later.times.get('b').slack], [1, 6, 0]);
  assert.equal(captionOf(scene({ items: two, links: [{ from: 'a', to: 'b' }] })), 'Critical path, 5 days: A → B');
});

test('each relation enters its successor at a point of its own, and no line shares a run with another into the same side', () => {
  const runs = (line) => line.points.slice(1).map((p, k) => [line.points[k], p]);
  for (const item of sample.items) {
    const box = boxOf(drawn, item.id);
    for (const x of [box.x, box.x + box.w]) {
      const ends = lines(drawn).map((s) => s.points.at(-1)).filter(([px, py]) => px === x && py > box.y && py < box.y + box.h).map(([, py]) => py).sort((a, b) => a - b);
      assert.ok(ends.every((y, k) => k === 0 || y - ends[k - 1] >= 12), `${item.id}: ${ends.length} arrows at ${ends.join(', ')}`);
    }
  }
  const sharing = (a, b) => runs(a).some(([p, q]) => runs(b).some(([u, v]) => {
    const flat = p[1] === q[1] && u[1] === v[1] && p[1] === u[1];
    const tall = p[0] === q[0] && u[0] === v[0] && p[0] === u[0];
    const span = (i, m, n) => [Math.min(m[i], n[i]), Math.max(m[i], n[i])];
    const [[a0, a1], [b0, b1]] = flat ? [span(0, p, q), span(0, u, v)] : [span(1, p, q), span(1, u, v)];
    return (flat || tall) && Math.min(a1, b1) - Math.max(a0, b0) > 1;
  }));
  const types = {
    items: [['a', 'Excavate'], ['b', 'Lay pipe'], ['c', 'Backfill'], ['d', 'Test the line'], ['e', 'Keep the old main']].map(([id, title], k) => ({ id, title, fields: { days: [3, 4, 2, 2, 3][k] } })),
    links: [{ from: 'a', to: 'b', fields: { type: 'SS', lag: 1 } }, { from: 'b', to: 'c', fields: { type: 'FF', lag: 1 } }, { from: 'b', to: 'd' }, { from: 'd', to: 'e', fields: { type: 'SF' } }, { from: 'a', to: 'c', fields: { lag: -1 } }]
  };
  for (const all of [lines(drawn), lines(scene(types))]) {
    for (const [k, a] of all.entries()) {
      for (const b of all.slice(k + 1)) assert.ok(samePoint(a.points[0], b.points[0]) || !sharing(a, b), `${JSON.stringify(a.points.at(-1))} and ${JSON.stringify(b.points.at(-1))} share a run`);
    }
  }
});

test('a line out of a start leaves near the side\'s top or bottom, toward its successor, and crosses no line coming in', () => {
  const launch = boxOf(drawn, 'pt-launch');
  const sf = lines(drawn).find((s) => s.points[0][0] === launch.x);
  assert.ok(sf.points[0][1] < launch.y + launch.h / 2 - 14, 'Launch → Run the old service leaves near its top');
  const cross = ([p, q], [u, v]) => {
    const [h, w] = p[1] === q[1] ? [[p, q], [u, v]] : [[u, v], [p, q]];
    if (h[0][1] !== h[1][1] || w[0][0] !== w[1][0]) return false;
    const between = (x, a, b) => x > Math.min(a, b) && x < Math.max(a, b);
    return between(w[0][0], h[0][0], h[1][0]) && between(h[0][1], w[0][1], w[1][1]);
  };
  const runs = (line) => line.points.slice(1).map((p, k) => [line.points[k], p]);
  for (const other of lines(drawn).filter((s) => s !== sf)) assert.ok(!runs(sf).some((r) => runs(other).some((o) => cross(r, o))), `SF crosses ${JSON.stringify(other.points[0])}`);
});
