// The line kind: lines by series over numbers or dates, gaps for missing data, markers, steps, areas, log scales, reference lines, annotations at points, notes under the chart.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, scene } from '../../diagrams/index.js';
import { axesDated, axesDayText, axesDays, axesLog, axesTitle } from '../../diagrams/kinds/axes.js';
import { dayOf } from '../../diagrams/layout.js';
import { textWidth } from '../../diagrams/scene.js';

const sample = KINDS.find((kind) => kind.name === 'line').sample;
const dots = (drawn) => drawn.shapes.filter((s) => s.t === 'dot' && s.ref);
const lines = (drawn) => drawn.shapes.filter((s) => s.t === 'poly' && !s.fill && s.points.length > 2);
const texts = (drawn) => drawn.shapes.filter((s) => s.t === 'text');
const bands = (drawn) => drawn.shapes.filter((s) => s.t === 'area' && s.ref && s.h > 100);
/** Words on a plate: the words, and the dark plate under them. */
const plates = (drawn) => texts(drawn).map((s) => ({ s, under: drawn.shapes.find((a) => a.t === 'area' && a.tone === 'ground' && Math.abs(a.x + a.w / 2 - s.x) < 0.01 && a.y < s.y && a.y + a.h > s.y) })).filter((p) => p.under).map(({ s, under }) => ({ ...s, box: under, ref: under.ref }));
const notes = (drawn) => texts(drawn).filter((s) => s.tone === 'muted').map((s) => s.text).join(' ');
const yTicks = (drawn) => texts(drawn).filter((s) => s.muted && s.anchor === 'end').map((s) => [Number(s.text.replace('k', 'e3')), s.y - s.size * 0.35]);
const near = (a, b, why) => assert.ok(Math.abs(a - b) < 0.01, `${why}: ${a} against ${b}`);
const day = (text) => dayOf({ fields: { x: text } }, 'x');
const plain = (xs, ys, options = {}) => ({ items: xs.map((x, k) => ({ id: `p${k}`, title: `P${k}`, fields: { x, y: ys[k] } })), options });

/** A linear map through two (value, place) pairs, to check every other place against. */
const lineThrough = ([v0, p0], [v1, p1]) => (v) => p0 + ((v - v0) * (p1 - p0)) / (v1 - v0);

test('dates read as dates: day and short month on the ticks, the year under the first, places in proportion to days', () => {
  assert.ok(axesDated(sample.items, 'x'));
  const drawn = scene('line', sample);
  const ticks = texts(drawn).filter((s) => s.muted && s.anchor === 'middle');
  assert.deepEqual(ticks.map((s) => s.text), ['7 Sep', '2026', '14 Sep', '21 Sep', '28 Sep', '5 Oct', '12 Oct', '19 Oct', '26 Oct']);
  const web = dots(drawn).filter((s) => s.ref.startsWith('ln-web'));
  const days = sample.items.filter((item) => item.id.startsWith('ln-web')).map((item) => day(item.fields.x));
  const at = lineThrough([days[0], web[0].x], [days.at(-1), web.at(-1).x]);
  web.forEach((s, k) => near(s.x, at(days[k]), `${s.ref} stands at its date`));
  near(ticks.find((s) => s.text === '5 Oct').x, at(day('2026-10-05')), 'the 5 Oct tick stands at 5 Oct');
});

test('a date scale ticks whole days, Mondays, or the 1st of months; June and July are said in full', () => {
  assert.equal(axesDayText(day('2026-03-04')), '4 Mar');
  assert.equal(axesDayText(day('2026-06-04')), '4 June');
  const weeks = axesDays(day('2026-09-02'), day('2026-10-28'), 8);
  assert.ok(weeks.ticks.every((d) => new Date(d * 86400000).getUTCDay() === 1), 'weekly ticks fall on Mondays');
  const months = axesDays(day('2025-09-15'), day('2026-10-15'), 7);
  assert.ok(months.ticks.length >= 4 && months.ticks.every((d) => new Date(d * 86400000).getUTCDate() === 1), 'monthly ticks fall on the 1st');
  assert.ok(!axesDated([{ fields: { x: 3 } }, { fields: { x: '12' } }], 'x'), 'numbers are not dates');
});

test('a time axis has tick marks and no gridlines; the value axis has light gridlines', () => {
  const drawn = scene('line', sample);
  const upright = drawn.shapes.filter((s) => s.t === 'line' && s.points.length === 2 && s.points[0][0] === s.points[1][0]);
  const marks = upright.filter((s) => s.tone === 'muted' && Math.abs(s.points[1][1] - s.points[0][1]) === 6);
  assert.equal(marks.length, 8, 'a short mark at each week');
  assert.ok(!upright.some((s) => s.tone === 'edge' && s.width === 1 && Math.abs(s.points[1][1] - s.points[0][1]) > 100), 'no gridline runs up the plot');
  assert.ok(drawn.shapes.filter((s) => s.t === 'line' && s.tone === 'edge' && s.width === 1 && s.points[0][1] === s.points[1][1]).length >= 4, 'gridlines across');
});

test('a missing value breaks its line instead of joining across it, and a light band in its tone, said "no data", shows where', () => {
  const drawn = scene('line', sample);
  assert.equal(lines(drawn).length, 3, 'Web whole; Mobile in two runs');
  assert.ok(!dots(drawn).some((s) => s.ref === 'ln-mobile-5'), 'no mark stands on the value scale for the missing value');
  const [band] = bands(drawn);
  assert.equal(band.ref, 'ln-mobile-5');
  assert.equal(band.tone, 1, 'in Mobile\'s tone');
  const [before, at, after] = ['ln-mobile-4', 'ln-web-5', 'ln-mobile-6'].map((id) => dots(drawn).find((s) => s.ref === id).x);
  near(band.x, (before + at) / 2, 'the band starts half-way from the week before');
  near(band.x + band.w, (at + after) / 2, 'and ends half-way to the week after');
  const word = texts(drawn).find((s) => s.text === 'Mobile\nno data');
  assert.ok(word && word.tone === 1 && word.x > band.x && word.x < band.x + band.w, 'said in the band, in Mobile\'s tone');
  assert.ok(lines(drawn).filter((line) => line.tone === 1).every((line) => line.points.every(([x]) => x < band.x || x > band.x + band.w)), 'no run spans the gap');
  assert.match(notes(drawn), /Lines break where a value is missing; a light band/);
  const one = scene('line', plain([1, 2, 3, 4, 5, 6], [3, '', '', 5, 6, 4]));
  assert.equal(bands(one).length, 2, 'a band for each missing value');
  assert.equal(texts(one).filter((s) => s.text === 'no data').length, 1, 'said once for a stretch, without a name for one series');
});

test('one line per series, in its own tone and marker shape, joined in order of x, with a legend', () => {
  const drawn = scene('line', sample);
  for (const line of lines(drawn)) line.points.slice(1).forEach(([x], k) => assert.ok(x > line.points[k][0], 'in order of x'));
  const looks = new Map(dots(drawn).filter((s) => s.tone !== 'grey').map((s) => [s.ref.split('-')[1], `${s.tone} ${s.shape}`]));
  assert.notEqual(looks.get('web'), looks.get('mobile'), 'each series has its own tone and marker');
  for (const name of ['Web', 'Mobile']) assert.ok(texts(drawn).some((s) => s.text === name && !s.muted), `the legend names ${name}`);
  const one = scene('line', plain([1, 2, 3], [1, 4, 9]));
  assert.ok(!texts(one).some((s) => !s.muted && s.weight !== 600), 'one series needs no legend');
});

test('every point is a marker that stands for its item (a missing one, its band), its height in proportion to its value', () => {
  const drawn = scene('line', sample);
  assert.deepEqual([...dots(drawn), ...bands(drawn)].map((s) => s.ref).sort(), sample.items.map((item) => item.id).sort());
  const ticks = yTicks(drawn);
  const at = lineThrough(ticks[0], ticks.at(-1));
  ticks.forEach(([value, place]) => near(place, at(value), `the ${value} tick`));
  for (const item of sample.items.filter((one) => one.fields.y !== undefined)) near(dots(drawn).find((s) => s.ref === item.id).y, at(item.fields.y), item.id);
  assert.ok(ticks.every(([value]) => value % 200 === 0), 'the y ticks are nice numbers');
});

test('markers off leaves only specks under the line, but a point alone between gaps keeps its marker', () => {
  const input = { items: [1, 2, 3, 4, 5, 6, 7].map((x) => ({ id: `m${x}`, fields: { x, y: x === 4 || x === 6 ? '' : x * 2 } })), options: { markers: false } };
  const marks = dots(scene('line', input));
  assert.ok(marks.filter((s) => s.ref !== 'm5' && s.ref !== 'm7').every((s) => s.r <= 1), 'no markers on the run of three');
  assert.ok(marks.filter((s) => s.ref === 'm5' || s.ref === 'm7').every((s) => s.r > 1), 'the points alone between gaps show');
  const two = scene('line', { items: sample.items, options: { markers: false } });
  assert.ok(!two.shapes.some((s) => s.t === 'dot' && !s.ref), 'the legend shows strokes only');
});

test('a step line holds each value until the next point', () => {
  const drawn = scene('line', plain([0, 1, 3, 4], [5, 8, 6, 9], { step: true }));
  const [line] = lines(drawn);
  assert.equal(line.points.length, 7);
  line.points.slice(1).forEach(([x, y], k) => assert.ok(x === line.points[k][0] || y === line.points[k][1], 'only across or up'));
  line.points.slice(1).forEach(([x, y], k) => assert.ok(k % 2 === 1 || y === line.points[k][1], 'across first, at the value before'));
});

test('an area fills down to a zero baseline, which its axis always holds; a log axis takes no area', () => {
  const drawn = scene('line', plain([0, 1, 2, 3], [50, 60, 55, 70], { area: true }));
  const ticks = yTicks(drawn);
  const zero = ticks.find(([value]) => value === 0);
  assert.ok(zero, 'the axis reaches 0');
  const fill = drawn.shapes.find((s) => s.t === 'poly' && s.fill);
  near(Math.max(...fill.points.map(([, y]) => y)), zero[1], 'the area reaches the baseline');
  const logged = scene('line', plain([0, 1, 2, 3], [50, 60, 55, 70], { area: true, log: { y: true } }));
  assert.ok(!logged.shapes.some((s) => s.t === 'poly' && s.fill), 'no area');
  assert.match(notes(logged), /zero baseline, which a log scale lacks/);
});

test('a log scale ticks whole powers (2 and 5 between over a short span), places values by their logs, and says so and its base', () => {
  assert.deepEqual(axesLog(3, 4200, 10, 5).ticks, [1, 10, 100, 1000, 10000]);
  assert.deepEqual(axesLog(12, 80, 10, 5).ticks, [10, 20, 50, 100]);
  assert.deepEqual(axesLog(3, 100, 2, 6).ticks, [2, 4, 8, 16, 32, 64, 128]);
  assert.deepEqual(axesLog(1, 1e9, 10, 5).ticks, [1, 100, 10000, 1e6, 1e8, 1e10]);
  assert.equal(axesTitle({ axis: { y: 'Requests' }, unit: { y: 'per day' } }, 'y', 'y', 10), 'Requests (per day), log scale (base 10)');
  const drawn = scene('line', plain([1, 2, 3, 4, 5], [3, 30, 300, -1, 3000], { log: { y: 10 }, axis: { y: 'Requests' } }));
  const ticks = yTicks(drawn);
  const at = (value) => ticks[0][1] + ((Math.log10(value) - Math.log10(ticks[0][0])) * (ticks.at(-1)[1] - ticks[0][1])) / (Math.log10(ticks.at(-1)[0]) - Math.log10(ticks[0][0]));
  for (const [id, value] of [['p0', 3], ['p1', 30], ['p4', 3000]]) near(dots(drawn).find((s) => s.ref === id).y, at(value), id);
  assert.ok(texts(drawn).some((s) => s.text === 'Requests, log scale (base 10)'));
  assert.ok(!dots(drawn).some((s) => s.ref === 'p3') && bands(drawn).some((s) => s.ref === 'p3'), 'a value below zero is a gap on a log scale');
  assert.match(notes(drawn), /1 value at or below zero cannot stand on a log scale/);
});

test('a reference line runs dashed at its value, labelled just right of the plot, and the axis reaches it', () => {
  const drawn = scene('line', sample);
  const rule = drawn.shapes.find((s) => s.t === 'line' && s.dash === 'dashed');
  const ticks = yTicks(drawn);
  near(rule.points[0][1], lineThrough(ticks[0], ticks.at(-1))(1500), 'at 1,500');
  const label = plates(drawn).find((s) => s.text === 'Target 1,500');
  assert.ok(label.box.x > rule.points[1][0], 'right of the plot');
  near(label.box.y + label.box.h / 2, rule.points[0][1], 'level with its line');
  assert.ok(label.size >= 15, 'at the charts\' type size');
  const high = scene('line', plain([1, 2, 3], [10, 12, 11], { reference: 40 }));
  assert.ok(yTicks(high).some(([value]) => value >= 40), 'the axis reaches a reference above the data');
});

test('an annotation stands on a plate joined to it by a leader, clear of every marker, its leader across no reference line', () => {
  const drawn = scene('line', sample);
  const note = plates(drawn).find((s) => s.text === 'Release 2.0');
  const point = dots(drawn).find((s) => s.ref === 'ln-web-5');
  assert.equal(note.ref, 'ln-web-5');
  assert.ok(note.size >= 15, 'at the charts\' type size');
  const leader = drawn.shapes.find((s) => s.t === 'line' && s.width === 1 && Math.abs(s.points[0][0] - point.x) < 0.01 && Math.abs(s.points[0][1] - point.y) < 8 && s.tone === 'muted');
  assert.ok(leader && [note.box.y, note.box.y + note.box.h].some((edge) => Math.abs(leader.points[1][1] - edge) < 0.01), 'the leader meets the plate');
  const box = note.box;
  for (const s of dots(drawn)) assert.ok(!(s.x + 5 > box.x && s.x - 5 < box.x + box.w && s.y + 5 > box.y && s.y - 5 < box.y + box.h), `${s.ref} is clear of the note`);
  const rule = drawn.shapes.find((s) => s.t === 'line' && s.dash === 'dashed').points[0][1];
  const [top, foot] = [Math.min(point.y, box.y), Math.max(point.y, box.y + box.h)];
  assert.ok(rule < top || rule > foot, 'neither the leader nor the plate crosses the target line');
});

test('x may be numbers; the axes carry their titles and units; the source and notes stand under the chart; nothing to plot is said plainly', () => {
  const drawn = scene('line', plain([100, 200, 400, 800], [10, 11, 12, 13], { axis: { x: 'Load', y: 'Latency' }, unit: { y: 'ms' } }));
  const xs = dots(drawn).map((s) => s.x);
  near(xs[1], lineThrough([100, xs[0]], [800, xs[3]])(200), 'x in proportion');
  assert.ok(texts(drawn).some((s) => s.text === 'Latency (ms)' && s.rotate === -90));
  assert.ok(texts(drawn).some((s) => s.text === 'Load'));
  assert.ok(texts(scene('line', sample)).some((s) => s.text === 'Weekly active users' && s.rotate === -90), 'the sample\'s y axis says weekly');
  const foot = texts(scene('line', sample)).filter((s) => s.tone === 'muted').map((s) => s.text);
  assert.deepEqual(foot.slice(0, 2), ['Source: Sandbox usage log, weekly distinct users', 'Notes:']);
  assert.ok(foot[2].startsWith('1. Mobile figures') && foot.at(-1).startsWith('2. Lines break'));
  assert.match(scene('line', { items: [{ id: 'a', fields: { x: 'soon' } }] }).shapes[1].text, /no points yet/);
});

test('no words overlap', () => {
  for (const input of [sample, { ...sample, options: { ...sample.options, step: true, area: true } }, plain([1, 2, 3, 4, 5], [3, 30, 300, -1, 3000], { log: { y: 10 } })]) {
    const words = texts(scene('line', input)).map((s) => {
      const lines = String(s.text).split('\n');
      const [w, h] = [Math.max(...lines.map((line) => textWidth(line, s.size))), s.size * (lines.length * 1.3 - 0.2)];
      return s.rotate ? { x: s.x - s.size, y: s.y - w / 2, w: s.size, h: w } : { x: s.x - { start: 0, middle: w / 2, end: w }[s.anchor ?? 'start'], y: s.y - s.size * 0.8, w, h };
    });
    const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    words.forEach((a, i) => words.slice(i + 1).forEach((b) => assert.ok(!overlap(a, b), `${JSON.stringify(a)} and ${JSON.stringify(b)}`)));
  }
});
