// The scatter kind: points at x and y, bubbles by area, series in tones, a least-squares trend with r², outliers named, log scales, jitter, error bars, notes under the chart.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, scene } from '../../diagrams/index.js';
import { scatFit, scatHash } from '../../diagrams/kinds/scatter-fit.js';
import { textWidth } from '../../diagrams/scene.js';

const sample = KINDS.find((kind) => kind.name === 'scatter').sample;
const dots = (drawn) => drawn.shapes.filter((s) => s.t === 'dot' && s.ref);
const texts = (drawn) => drawn.shapes.filter((s) => s.t === 'text');
/** Words on a plate: the words, and the dark plate under them. */
const plates = (drawn) => texts(drawn).map((s) => ({ s, under: drawn.shapes.find((a) => a.t === 'area' && a.tone === 'ground' && Math.abs(a.x + a.w / 2 - s.x) < 0.01 && a.y < s.y && a.y + a.h > s.y) })).filter((p) => p.under).map(({ s, under }) => ({ ...s, box: under }));
const notes = (drawn) => texts(drawn).filter((s) => s.tone === 'muted').map((s) => s.text).join(' ');
const whiskers = (drawn) => drawn.shapes.filter((s) => s.t === 'line' && s.ends?.[0] === 'bar');
const near = (a, b, why, by = 0.01) => assert.ok(Math.abs(a - b) < by, `${why}: ${a} against ${b}`);
const dotOf = (drawn, id) => dots(drawn).find((s) => s.ref === id);
const plain = { items: sample.items.map(({ fields: { size, ...rest }, ...item }) => ({ ...item, fields: rest })), options: { ...sample.options, trend: false } };
const xTicks = (drawn) => texts(drawn).filter((s) => s.muted && s.anchor === 'middle').map((s) => [Number(s.text.replace('k', 'e3')), s.x]);

/** The box a text (or its plate) takes; and a dot's. */
const boxOf = (s) => {
  if (s.box) return s.box;
  const w = textWidth(s.text, s.size);
  if (s.rotate) return { x: s.x - s.size, y: s.y - w / 2, w: s.size, h: w };
  return { x: s.x - { start: 0, middle: w / 2, end: w }[s.anchor ?? 'start'], y: s.y - s.size * 0.8, w, h: s.size * 1.1 };
};
const discOf = (s) => ({ x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 });
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test('every point stands for its item, placed in proportion to its x and y', () => {
  const drawn = scene('scatter', sample);
  assert.equal(dots(drawn).length, sample.items.length);
  const [a, b] = [sample.items[0], sample.items[5]];
  const [da, db] = [dotOf(drawn, a.id), dotOf(drawn, b.id)];
  for (const item of sample.items) {
    const d = dotOf(drawn, item.id);
    near(d.x, da.x + ((item.fields.x - a.fields.x) * (db.x - da.x)) / (b.fields.x - a.fields.x), `${item.id} x`);
    near(d.y, da.y + ((item.fields.y - a.fields.y) * (db.y - da.y)) / (b.fields.y - a.fields.y), `${item.id} y`);
  }
});

test('a bubble\'s area, not its radius, is in proportion to its size; the largest is drawn first; every mark is ringed', () => {
  const drawn = scene('scatter', sample);
  const per = dotOf(drawn, 'sc-comments').r ** 2 / 140;
  for (const item of sample.items) near(dotOf(drawn, item.id).r ** 2 / item.fields.size, per, item.id);
  const radii = dots(drawn).map((s) => s.r);
  radii.slice(1).forEach((r, k) => assert.ok(r <= radii[k], 'largest first'));
  assert.ok(dots(drawn).every((s) => s.ring), 'ringed, so overlapping bubbles stay apart');
  assert.ok(texts(drawn).some((s) => s.text === 'Feature requests (count):'), 'a key to the sizes, saying what is counted');
  const keys = drawn.shapes.filter((s) => s.t === 'dot' && !s.ref && s.tone === 'grey');
  for (const key of keys) {
    const value = Number(texts(drawn).find((s) => Math.abs(s.x - (key.x + key.r + 8)) < 0.01).text);
    near(key.r ** 2 / value, per, `the key's ${value} at its true area`);
  }
});

test('series get distinct tones and a legend; without sizes, distinct marker shapes too', () => {
  for (const input of [sample, plain]) {
    const drawn = scene('scatter', input);
    const look = (series) => new Set(input.items.filter((item) => item.fields.series === series).map((item) => `${dotOf(drawn, item.id).tone} ${dotOf(drawn, item.id).shape}`));
    const [board, sandbox] = [look('Board'), look('Sandbox')];
    assert.equal(board.size, 1);
    assert.equal(sandbox.size, 1);
    assert.notEqual([...board][0].split(' ')[0], [...sandbox][0].split(' ')[0], 'distinct tones');
    for (const name of ['Board', 'Sandbox']) assert.ok(texts(drawn).some((s) => s.text === name), `the legend names ${name}`);
  }
  assert.equal(new Set(dots(scene('scatter', plain)).map((s) => s.shape)).size, 2, 'plain points take a shape per series');
});

test('the trend is the least-squares line of y on x over the points\' span, its r² in the legend', () => {
  const drawn = scene('scatter', sample);
  const pairs = sample.items.map((item) => [item.fields.x, item.fields.y]);
  const n = pairs.length;
  const [mx, my] = [pairs.reduce((s, [x]) => s + x, 0) / n, pairs.reduce((s, [, y]) => s + y, 0) / n];
  const slope = pairs.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / pairs.reduce((s, [x]) => s + (x - mx) ** 2, 0);
  const r = pairs.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / Math.sqrt(pairs.reduce((s, [x]) => s + (x - mx) ** 2, 0) * pairs.reduce((s, [, y]) => s + (y - my) ** 2, 0));
  near(scatFit(pairs).slope, slope, 'the slope');
  near(scatFit(pairs).r2, r * r, 'r² is the squared correlation');
  const line = drawn.shapes.find((s) => s.t === 'line' && s.dash === 'dashed');
  const [a, b] = [sample.items[0], sample.items[5]];
  const [da, db] = [dotOf(drawn, a.id), dotOf(drawn, b.id)];
  const place = (x, y) => [da.x + ((x - a.fields.x) * (db.x - da.x)) / (b.fields.x - a.fields.x), da.y + ((y - a.fields.y) * (db.y - da.y)) / (b.fields.y - a.fields.y)];
  for (const [k, x] of [[0, 1], [1, 19]]) {
    const [px, py] = place(x, my + slope * (x - mx));
    near(line.points[k][0], px, `end ${k} at x = ${x}, the points' ${k ? 'greatest' : 'least'}`);
    near(line.points[k][1], py, `end ${k} on the line`);
  }
  assert.ok(texts(drawn).some((s) => s.text === `Least-squares fit, r² = ${(r * r).toFixed(2)}`));
  assert.equal(scatFit([[1, 1], [2, 2]]), null, 'no fit under 3 points');
  assert.match(notes(scene('scatter', { items: sample.items.slice(0, 2), options: { trend: true } })), /No trend line/);
});

test('a point far off the line is an outlier, named first on a plate; names may be outliers only, or none', () => {
  const drawn = scene('scatter', sample);
  const presence = plates(drawn).find((s) => s.text === 'Presence');
  assert.ok(presence, 'Presence, 2.5 standard deviations off, is named on a plate');
  assert.ok(presence.size >= 15, 'at the charts\' type size');
  assert.equal(plates(drawn).length, 1, 'no other point is that far off');
  assert.match(notes(drawn), /more than 2 standard deviations of the residuals/);
  const rest = sample.items.filter((item) => item.id !== 'sc-presence').map((item) => [item.fields.x, item.fields.y]);
  const without = scatFit(rest);
  assert.ok(notes(drawn).includes(`The least-squares line includes Presence; fitted without it, r² = ${without.r2.toFixed(2)} and the slope ${without.slope.toFixed(2)} (${scatFit(sample.items.map((item) => [item.fields.x, item.fields.y])).slope.toFixed(2)} with it).`), 'the note says the fit runs through the outlier, and how it fits without');
  assert.equal(without.r2.toFixed(2), '0.98');
  const only = scene('scatter', { ...sample, options: { ...sample.options, names: 'outliers' } });
  assert.ok(!texts(only).some((s) => s.text !== 'Presence' && sample.items.some((item) => item.title === s.text)) && plates(only).length === 1);
  const none = scene('scatter', { ...sample, options: { ...sample.options, names: 'none' } });
  assert.ok(!plates(none).length && !texts(none).some((s) => sample.items.some((item) => item.title === s.text)));
});

test('names stand beside their points, never over another name, point or the trend line; crowded names are left out', () => {
  for (const input of [sample, plain]) {
    const drawn = scene('scatter', input);
    const onPlates = plates(drawn);
    const names = [...texts(drawn).filter((s) => !onPlates.some((p) => p.text === s.text)), ...onPlates].filter((s) => input.items.some((item) => item.title === s.text));
    const unnamed = input.items.filter((item) => !names.some((s) => s.text === item.title));
    assert.deepEqual(unnamed.map((item) => item.title), [], `every point is named (${unnamed.map((item) => item.title)})`);
    const boxes = names.map(boxOf);
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => assert.ok(!overlap(a, b), `${names[i].text} overlaps another name`)));
    names.forEach((name, i) => dots(drawn).forEach((d) => assert.ok(!overlap(boxes[i], discOf(d)), `${name.text} covers ${d.ref}`)));
    const line = drawn.shapes.find((s) => s.t === 'line' && s.dash === 'dashed');
    if (line) names.forEach((name, i) => [0, 0.25, 0.5, 0.75, 1].forEach((f) => {
      const [x, y] = [line.points[0][0] + (line.points[1][0] - line.points[0][0]) * f, line.points[0][1] + (line.points[1][1] - line.points[0][1]) * f];
      assert.ok(!overlap(boxes[i], { x: x - 1, y: y - 1, w: 2, h: 2 }), `${name.text} sits on the trend line`);
    }));
  }
  const crowd = Array.from({ length: 6 }, (_, k) => ({ id: `c${k}`, title: `Crowded ${k}`, fields: { x: 5 + k * 0.01, y: 5 } }));
  const drawn = scene('scatter', { items: [...crowd, { id: 'far', title: 'Far', fields: { x: 20, y: 0 } }, { id: 'low', title: 'Low', fields: { x: 0, y: 10 } }] });
  const named = texts(drawn).filter((s) => /^Crowded \d$/.test(s.text));
  assert.ok(named.length >= 1 && named.length < crowd.length, `some crowded names are left out (${named.length} kept)`);
  const left = crowd.filter((item) => !named.some((s) => s.text === item.title)).map((item) => `${item.title} (${item.fields.x}, ${item.fields.y})`);
  assert.ok(notes(drawn).includes(`Not named, for want of room: ${left.join(', ')}.`), 'the note lists each point left unnamed, with its values');
  assert.doesNotMatch(notes(scene('scatter', sample)), /Not named/, 'the sample names every point');
});

test('a log axis ticks whole powers, places values by their logs, says so and its base, and leaves out what it cannot show', () => {
  const items = [[1, 5], [10, 7], [100, 9], [1000, 11], [-4, 6], [0, 8]].map(([x, y], k) => ({ id: `g${k}`, title: `G${k}`, fields: { x, y } }));
  const drawn = scene('scatter', { items, options: { log: { x: true }, axis: { x: 'Users' } } });
  const ticks = xTicks(drawn);
  assert.deepEqual(ticks.map(([value]) => value), [1, 10, 100, 1000]);
  [0, 1, 2, 3].forEach((k) => near(dotOf(drawn, `g${k}`).x, ticks[k][1], `g${k} on its power`));
  assert.ok(texts(drawn).some((s) => s.text === 'Users, log scale (base 10)'));
  assert.equal(dots(drawn).length, 4);
  assert.match(notes(drawn), /2 points at or below zero cannot stand on a log scale/);
  const fitted = scene('scatter', { items, options: { log: { x: true }, trend: true } });
  assert.match(notes(fitted), /fitted to the logs of the values/);
});

test('jitter moves each point a small fixed amount, the same every time, and the chart says so', () => {
  const input = { ...plain, options: { ...plain.options, jitter: true } };
  const [still, moved, again] = [scene('scatter', plain), scene('scatter', input), scene('scatter', input)];
  assert.deepEqual(moved, again, 'the same drawing every time');
  const span = Math.max(...xTicks(still).map(([, x]) => x)) - Math.min(...xTicks(still).map(([, x]) => x));
  for (const item of plain.items) {
    const [a, b] = [dotOf(still, item.id), dotOf(moved, item.id)];
    assert.ok(Math.abs(a.x - b.x) <= span * 0.02 + 0.01 && Math.abs(a.y - b.y) <= 400 * 0.02 + 0.01, `${item.id} moves at most 2%`);
  }
  assert.ok(plain.items.some((item) => dotOf(still, item.id).x !== dotOf(moved, item.id).x), 'points move');
  assert.match(notes(moved), /jittered by up to 2% of each axis/);
  assert.equal(scatHash('sc-undo:x'), scatHash('sc-undo:x'));
  assert.ok(scatHash('a') >= 0 && scatHash('a') < 1 && scatHash('a') !== scatHash('b'));
});

test('error bars run from value less error to value plus it, through the point, and the note says what they show', () => {
  const items = [[2, 10, 0.5, 2], [4, 14, 0, 3], [6, 13, 1, 0], [8, 19, 0.5, 1.5]].map(([x, y, xError, yError], k) => ({ id: `e${k}`, title: `E${k}`, fields: { x, y, xError, yError } }));
  const drawn = scene('scatter', { items, options: { errorMeaning: '±1 standard error' } });
  assert.equal(whiskers(drawn).length, 6);
  const [a, b] = [dotOf(drawn, 'e0'), dotOf(drawn, 'e3')];
  const at = (x, y) => [a.x + ((x - 2) * (b.x - a.x)) / 6, a.y + ((y - 10) * (b.y - a.y)) / 9];
  const up = whiskers(drawn).find((s) => Math.abs(s.points[0][0] - a.x) < 0.01);
  near(Math.min(...up.points.map(([, y]) => y)), at(2, 12)[1], 'the top at y + error');
  near(Math.max(...up.points.map(([, y]) => y)), at(2, 8)[1], 'the foot at y − error');
  const across = whiskers(drawn).find((s) => Math.abs(s.points[0][1] - a.y) < 0.01);
  near(Math.min(...across.points.map(([x]) => x)), at(1.5, 10)[0], 'the left at x − error');
  assert.match(notes(drawn), /Error bars show ±1 standard error/);
});

test('the axes have nice ticks and their titles with units; dates may stand on x; the source stands under the chart', () => {
  const drawn = scene('scatter', sample);
  assert.ok(texts(drawn).some((s) => s.text === 'Build effort (days)'));
  assert.ok(texts(drawn).some((s) => s.text === 'Adoption (% of users)' && s.rotate === -90));
  const ticks = texts(drawn).filter((s) => s.muted).map((s) => Number(s.text));
  assert.ok(ticks.every((v) => Number.isFinite(v) && v % 5 === 0), `nice ticks: ${ticks}`);
  const dated = scene('scatter', { items: [{ id: 'a', title: 'A', fields: { x: '2026-01-10', y: 1 } }, { id: 'b', title: 'B', fields: { x: '2026-03-20', y: 2 } }] });
  assert.ok(texts(dated).some((s) => /^\d+ (Jan|Feb|Mar)$/.test(s.text)), 'date ticks');
  const source = texts(drawn).find((s) => s.text.startsWith('Source: '));
  assert.ok(source.y > Math.max(...texts(drawn).filter((s) => s !== source && s.tone !== 'muted').map((s) => s.y)), 'the source is under everything');
});
