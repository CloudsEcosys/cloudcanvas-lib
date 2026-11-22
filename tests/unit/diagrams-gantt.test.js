// The gantt kind: a precedence-diagramming schedule on a working calendar: bars between the ends their relations
// join, the critical path red, baselines, summaries numbered as a work breakdown, milestones, today and the legend.
import assert from 'node:assert/strict';
import test from 'node:test';
import { drawScene } from '../../diagrams/draw.js';
import { KINDS } from '../../diagrams/kinds/gantt.js';
import { ganttPreds } from '../../diagrams/kinds/gantt-plan.js';
import { TYPE, textWidth } from '../../diagrams/scene.js';

const kind = KINDS.find((one) => one.name === 'gantt');
const scene = (input) => drawScene([{ ...kind, draw: kind.draw.name }], { [kind.draw.name]: kind.draw }, 'gantt', input);
const sample = kind.sample;
const drawn = scene(sample);
const scale = kind.options.scale;
const dayOf = (date) => Date.parse(date) / 86400000;
const bar = (s, id) => s.shapes.find((one) => one.t === 'area' && one.ref === id);
const arrows = (s) => s.shapes.filter((one) => one.t === 'line' && one.ends?.[1] === 'arrow');
const plates = (s) => s.shapes.filter((one) => one.t === 'plate').map((one) => one.text);
const near = (a, b) => Math.abs(a - b) < 0.01;
const samePoint = ([x, y], [u, v]) => near(x, u) && near(y, v);
const origin = bar(drawn, 'gt-contract').x;
const xOf = (date) => origin + (dayOf(date) - dayOf('2026-11-02')) * scale;

// Each task's first day and the day after its last, worked by hand: Monday to Friday, Thursday 26 November off.
// kinds SS+2 → tests starts two working days after kinds starts; preview FF+2 finishes two working days after kinds;
// QA waits for tests (Wed 25) past the day off; the freeze holds until Release starts (SF).
const SPANS = {
  'gt-contract': ['2026-11-02', '2026-11-05'], 'gt-layout': ['2026-11-05', '2026-11-12'], 'gt-kinds': ['2026-11-12', '2026-11-21'],
  'gt-tests': ['2026-11-16', '2026-11-26'], 'gt-preview': ['2026-11-20', '2026-11-25'], 'gt-qa': ['2026-11-27', '2026-12-02'],
  'gt-release': ['2026-12-02', '2026-12-04'], 'gt-freeze': ['2026-11-30', '2026-12-02']
};
const CRITICAL = ['gt-contract', 'gt-layout', 'gt-kinds', 'gt-tests', 'gt-qa', 'gt-release'];

test('the schedule: each bar from its start to its finish on the working calendar, by its relations', () => {
  for (const [id, [start, end]] of Object.entries(SPANS)) {
    const box = bar(drawn, id);
    assert.ok(near(box.x, xOf(start)), `${id} starts on ${start}: ${(box.x - origin) / scale}`);
    assert.ok(near(box.x + box.w, xOf(end)), `${id} finishes before ${end}: ${(box.x + box.w - origin) / scale}`);
  }
});

test('the critical path is computed and marked: its bars and the relations that drive them red, the rest in their group\'s tone', () => {
  for (const id of Object.keys(SPANS)) assert.equal(bar(drawn, id).tone === 'red', CRITICAL.includes(id), id);
  assert.equal(drawn.shapes.find((one) => one.t === 'dot' && one.ref === 'gt-signoff').tone, 'red');
  const red = arrows(drawn).filter((one) => one.tone === 'red');
  assert.equal(red.length, 6, 'contract → layout → kinds (SS+2) → tests → QA → sign-off → release');
  assert.ok(red.every((one) => one.width > 2) && arrows(drawn).filter((one) => one.tone !== 'red').every((one) => one.width < 2));
  const plain = scene({ ...sample, options: { ...sample.options, critical: false } });
  assert.ok(!plain.shapes.some((one) => one.tone === 'red'), 'critical: false marks nothing');
});

const TYPES = {
  items: [
    { id: 'a', title: 'A', fields: { start: '2026-03-02', days: 4 } },
    { id: 'b', title: 'B', fields: { after: 'a FS+3', days: 2 } },
    { id: 'c', title: 'C', fields: { after: 'a SS+1', days: 5 } },
    { id: 'd', title: 'D', fields: { after: 'c FF+1', days: 2 } },
    { id: 'e', title: 'E', fields: { days: 3 } },
    { id: 'f', title: 'F', fields: { after: 'c', days: 3 } },
    { id: 'g', title: 'G', fields: { after: 'f -2', days: 3 } }
  ],
  links: [{ from: 'f', to: 'e', fields: { type: 'SF' } }]
};

test('each relation type joins the bar ends it speaks of, and says its type and lag on a plate', () => {
  const s = scene(TYPES);
  const ends = (id) => { const box = bar(s, id); return { start: box.x, end: box.x + box.w, mid: box.y + box.h / 2, top: box.y }; };
  const joins = [['a', 'b', 'end', 'mid', 'start', 'mid'], ['a', 'c', 'start', 'top', 'start', 'mid'], ['c', 'd', 'end', 'mid', 'end', 'top'], ['f', 'e', 'start', 'top', 'end', 'top'], ['f', 'g', 'end', 'mid', 'start', 'mid'], ['c', 'f', 'end', 'mid', 'start', 'mid']];
  // Into a start: from its left at its middle, or dropped straight onto its top near its start.
  const enters = (pts, q, into, iy) => {
    const [[px, py], [x, y]] = [pts.at(-2), pts.at(-1)];
    if (into === 'end') return samePoint([x, y], [q.end, q.top]) && px > q.end;
    if (samePoint([x, y], [q.start, q.mid])) return px < q.start;
    return near(y, q.top) && x >= q.start + 6 && x <= q.start + 18 && near(px, x) && py < y && iy === 'mid';
  };
  for (const [a, b, out, oy, into, iy] of joins) {
    const [p, q] = [ends(a), ends(b)];
    const line = arrows(s).find((one) => samePoint(one.points[0], [p[out], p[oy]]) && enters(one.points, q, into, iy));
    assert.ok(line, `${a} → ${b}: out of its ${out}, into the ${into}`);
  }
  assert.deepEqual(plates(s).sort(), ['FF +1', 'FS +3', 'FS −2', 'SF', 'SS +1']);
});

test('a line drops straight into a successor that starts at or after the end it leaves, out of the bar\'s own end', () => {
  const points = (s, from, to) => arrows(s).find((one) => samePoint(one.points[0], [bar(s, from).x + bar(s, from).w, bar(s, from).y + bar(s, from).h / 2]) && bar(s, to) && near(one.points.at(-1)[1], bar(s, to).y + (one.points.length > 3 ? bar(s, to).h / 2 : 0)))?.points;
  const tests = points(drawn, 'gt-tests', 'gt-qa');
  assert.ok(tests && tests.length === 4 && tests.every((p, k) => k === 0 || p[0] >= tests[k - 1][0]), 'Kind tests → QA: out, down, into its start, never back');
  const turned = (line) => Math.max(0, ...line.points.map(([x]) => line.points[1][0] - x));
  for (const line of arrows(drawn)) assert.ok(turned(line) <= 24, `no line turns back more than a step: ${JSON.stringify(line.points[0])}`);
  const late = scene({
    items: [{ id: 'a', title: 'A', fields: { start: '2026-03-02', days: 2, baseStart: '2026-03-16', baseDays: 2 } }, { id: 'm', title: 'M', fields: { after: 'a', milestone: true, baseStart: '2026-03-20' } }],
    options: {}
  });
  const [a, line] = [bar(late, 'a'), arrows(late)[0]];
  assert.ok(near(line.points[1][0], a.x + a.w + 10), 'out of the bar\'s end, not past its baseline');
  const diamond = late.shapes.find((one) => one.t === 'dot' && one.tone !== 'grey');
  const date = late.shapes.find((one) => one.t === 'text' && one.text === 'Mar 3');
  assert.ok(date && near(date.x, diamond.x + diamond.r * 1.3 + 20), 'the date stands beside its diamond, not its baseline\'s');
});

test('done fills as far as its share of the task\'s working days, over the weekend', () => {
  const fill = (id) => drawn.shapes.find((one) => one.t === 'area' && one.ref === id && one.fill === 0.85);
  assert.ok(near(fill('gt-tests').x + fill('gt-tests').w, xOf('2026-11-18') + 0.4 * scale), 'Kind tests: 2.4 of 8 working days, from Mon 16');
  assert.ok(near(fill('gt-kinds').x + fill('gt-kinds').w, xOf('2026-11-18') + 0.9 * scale), 'Draw the kinds: 4.9 of 7, from Thu 12 over the weekend');
});

test('a task an `after` names that is not found is marked on the row that names it', () => {
  const s = scene({ items: [{ id: 'a', title: 'A', fields: { start: '2026-03-02', days: 2 } }, { id: 'b', title: 'B', fields: { after: 'a, gone SS', days: 2 } }, { id: 'u', title: 'U', fields: { after: 'nowhere' } }] });
  const marks = s.shapes.filter((one) => one.t === 'text' && one.tone === 'amber').map((one) => one.text);
  assert.deepEqual(marks, ['after gone: no such task', 'after nowhere: no such task']);
  assert.equal(arrows(s).length, 1, 'the relation to a stays');
});

test('lags and leads count working days: FS+3 runs over the weekend, FS −2 overlaps', () => {
  const s = scene(TYPES);
  const x = (date) => bar(s, 'a').x + (dayOf(date) - dayOf('2026-03-02')) * scale;
  assert.ok(near(bar(s, 'b').x, x('2026-03-11')), 'A ends Thu 5; three working days later is Wed 11');
  assert.ok(near(bar(s, 'c').x, x('2026-03-03')), 'SS+1');
  assert.ok(near(bar(s, 'd').x + bar(s, 'd').w, x('2026-03-11')), 'FF+1: D finishes a working day after C (Mon 9)');
  assert.ok(near(bar(s, 'e').x + bar(s, 'e').w, x('2026-03-10')), 'SF: E finishes as F starts (Tue 10)');
  assert.ok(near(bar(s, 'g').x, x('2026-03-11')), 'FS −2: G starts two working days before F ends');
});

test('the relation words in `after` read as the Predecessors column does', () => {
  assert.deepEqual(ganttPreds('gt-a SS+2, gt-b FF, gt-c -1, gt-d FS−1d gt-e'), [
    { id: 'gt-a', type: 'SS', lag: 2 }, { id: 'gt-b', type: 'FF', lag: 0 }, { id: 'gt-c', type: 'FS', lag: -1 }, { id: 'gt-d', type: 'FS', lag: -1 }, { id: 'gt-e', type: 'FS', lag: 0 }
  ]);
  const items = [{ id: 'a', title: 'A', fields: { start: '2026-03-02', days: 2 } }, { id: 'b', title: 'B', fields: { start: '2026-03-04', days: 2 } }];
  assert.equal(arrows(scene({ items, links: [{ from: 'a', to: 'b' }] })).length, 0, 'a link is no relation unless it says so');
  assert.equal(arrows(scene({ items, links: [{ from: 'a', to: 'b', fields: { dep: true } }] })).length, 1);
});

test('non-working days are shaded and held off: weekends by the work week, and the days off', () => {
  const offs = drawn.shapes.filter((one) => one.t === 'area' && one.tone === 'edge' && one.stroke === false);
  const at = (date) => offs.some((one) => near(one.x, xOf(date)));
  assert.ok(at('2026-11-07') && at('2026-11-26') && !at('2026-11-25'), 'Saturdays and the day off are shaded');
  const items = [{ id: 'a', title: 'A', fields: { start: '2026-03-05', days: 5 } }];
  const five = scene({ items, options: { off: '2026-03-09' } });
  assert.ok(near(bar(five, 'a').w, 8 * scale), 'Thu, Fri, (weekend, day off), Tue, Wed, Thu');
  const seven = scene({ items, options: { workweek: 7 } });
  assert.ok(near(bar(seven, 'a').w, 5 * scale));
  assert.ok(!seven.shapes.some((one) => one.t === 'area' && one.tone === 'edge' && one.stroke === false), 'nothing is non-working');
});

test('a baseline is a grey bar under its task, a milestone\'s a grey diamond; with none, bars are full height', () => {
  const [kinds, base] = [bar(drawn, 'gt-kinds'), drawn.shapes.filter((one) => one.t === 'area' && one.tone === 'grey' && one.fill === 0.7)];
  const under = base.find((one) => near(one.x, xOf('2026-11-11')));
  assert.ok(under && near(under.w, 8 * scale) && under.y > kinds.y + kinds.h, 'Draw the kinds was planned for six working days, Nov 11 to 18');
  assert.equal(base.length, 6, 'five baselines, and the legend\'s');
  assert.ok(drawn.shapes.some((one) => one.t === 'dot' && one.tone === 'grey' && near(one.x, xOf('2026-11-27'))));
  assert.equal(bar(scene({ items: [{ id: 'a', title: 'A', fields: { start: '2026-03-02', days: 2 } }] }), 'a').h, 22);
});

test('summary rows span their tasks with their ends turned down, numbered as a work breakdown', () => {
  const texts = drawn.shapes.filter((one) => one.t === 'text').map((one) => one.text);
  for (const word of ['WBS', '1', '1.1', '2.3', '3', '3.4', 'Design', 'Build', 'Ship']) assert.ok(texts.includes(word), word);
  const ship = bar(drawn, 'gt-ship');
  assert.ok(near(ship.x, xOf('2026-11-27')) && near(ship.x + ship.w, xOf('2026-12-04')), 'the summary item spans QA to Release, standing for its card');
  assert.equal(drawn.shapes.filter((one) => one.t === 'poly' && one.closed).length, 6 + 2, 'two turned-down ends for each of three summaries, and the legend\'s');
  assert.ok(texts.includes('41%'), 'Build is done by its tasks\' days: (7 × 0.7 + 8 × 0.3) / 18');
  const nested = scene({
    items: [{ id: 'p', title: 'P' }, { id: 'q', title: 'Q', fields: { group: 'p' } }, { id: 'x', title: 'X', fields: { group: 'q', start: '2026-03-02', days: 1, wbs: 'A-7' } }],
    options: { wbs: true }
  });
  assert.deepEqual(nested.shapes.filter((one) => one.t === 'text' && one.muted && /^[\dA]/.test(one.text) && one.x === 0).map((one) => one.text), ['1', '1.1', 'A-7']);
});

test('a milestone is a diamond; set by the task before it, it stands at that task\'s finish', () => {
  const diamond = drawn.shapes.find((one) => one.t === 'dot' && one.ref === 'gt-signoff');
  assert.equal(diamond.shape, 'diamond');
  assert.ok(near(diamond.x, xOf('2026-12-02')) && drawn.shapes.some((one) => one.t === 'text' && one.text === 'Dec 1'), 'QA finishes at the end of Dec 1');
  const s = scene({ items: [{ id: 'a', title: 'A', fields: { start: '2026-03-02', days: 0 } }] });
  assert.equal(s.shapes.find((one) => one.ref === 'a').shape, 'diamond', 'days: 0 is a milestone');
});

test('today is a dashed amber line through its day, only when the option says; the legend names what the chart uses', () => {
  const today = drawn.shapes.find((one) => one.t === 'line' && one.tone === 'amber');
  assert.ok(near(today.points[0][0], xOf('2026-11-18') + scale / 2) && today.dash === 'dashed');
  const texts = drawn.shapes.filter((one) => one.t === 'text').map((one) => one.text);
  assert.ok(texts.includes('today, Nov 18'));
  for (const name of ['Critical path', 'Done', 'Baseline', 'Milestone', 'Summary', 'Today', 'Non-working day']) assert.ok(texts.includes(name), name);
  const bare = scene({ ...sample, options: {} });
  assert.ok(!bare.shapes.some((one) => one.tone === 'amber') && !bare.shapes.some((one) => one.text === 'Today'));
});

test('owners stand after the bar, on chips that stand for the cast cards', () => {
  const tests = bar(drawn, 'gt-tests');
  const chip = drawn.shapes.find((one) => one.t === 'area' && one.ref === 'cast-op-b');
  assert.ok(chip.x > tests.x + tests.w && chip.y < tests.y + tests.h && chip.y + chip.h > tests.y);
  for (const id of ['cast-coord-a', 'cast-op-a', 'cast-op-b']) assert.ok(drawn.shapes.some((one) => one.ref === id), id);
});

test('no line runs through a bar, a baseline or a chip; no plate covers one; no words overlap', () => {
  for (const s of [drawn, scene(TYPES)]) {
    const solid = s.shapes.filter((one) => one.t === 'area' && one.tone !== 'edge' && one.fill !== 0).map((one) => ({ x: one.x + 1, y: one.y + 1, w: one.w - 2, h: one.h - 2 }));
    const hits = (r) => solid.some((b) => r.x < b.x + b.w && b.x < r.x + r.w && r.y < b.y + b.h && b.y < r.y + r.h);
    for (const line of arrows(s)) {
      for (const [[x0, y0], [x1, y1]] of line.points.slice(1).map((p, k) => [line.points[k], p])) assert.ok(!hits({ x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0), h: Math.abs(y1 - y0) }), `a run ${x0},${y0} → ${x1},${y1} crosses a bar`);
    }
    for (const plate of s.shapes.filter((one) => one.t === 'plate')) assert.ok(!hits({ x: plate.x - textWidth(plate.text, TYPE.small) / 2 - 6, y: plate.y - 11, w: textWidth(plate.text, TYPE.small) + 12, h: 22 }), plate.text);
  }
  const extent = (t) => {
    const [w, size] = [textWidth(t.text, t.size ?? TYPE.text), t.size ?? TYPE.text];
    return { text: t.text, x: t.anchor === 'middle' ? t.x - w / 2 : t.anchor === 'end' ? t.x - w : t.x, y: t.y - size * 0.8, w, h: size };
  };
  const texts = drawn.shapes.filter((one) => one.t === 'text').map(extent);
  for (const [k, a] of texts.entries()) {
    for (const b of texts.slice(k + 1)) assert.ok(!(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h), `"${a.text}" overlaps "${b.text}"`);
  }
});

test('an item with no dates says so in its row; a chart with no dates at all says so plainly', () => {
  const s = scene({ items: [{ id: 'a', title: 'A', fields: { start: '2026-03-02', days: 2 } }, { id: 'u', title: 'Idea' }] });
  assert.ok(s.shapes.some((one) => one.t === 'text' && one.text === 'no dates'));
  assert.ok(s.shapes.some((one) => one.t === 'area' && one.ref === 'u'), 'its row stands for its card');
  assert.match(scene({ items: [{ id: 'a', title: 'A' }] }).shapes[1].text, /no task has a start date/);
});
