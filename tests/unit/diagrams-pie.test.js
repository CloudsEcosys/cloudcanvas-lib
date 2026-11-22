// The pie kind: wedges from 12 o'clock clockwise whose angles are the values' shares, every share named, no label on
// another; small parts merged into "Other", last; a cap on wedges; a key instead of labels; percent, value or both; an
// exploded wedge; a donut with the total and its unit; warnings when the values are not parts of one whole, or not all
// of it (the gap a hatched wedge, placed by size, counted toward the cap); and a sample that keeps to ONS's rules.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, scene } from '../../diagrams/index.js';
import { pieAmount, piePercent } from '../../diagrams/kinds/pie.js';
import { TONES, TYPE, textWidth } from '../../diagrams/scene.js';

const kind = KINDS.find((each) => each.name === 'pie');
const sample = kind.sample;
const TAU = Math.PI * 2;
const wedges = (drawn) => drawn.shapes.filter((s) => s.t === 'arc');
const texts = (drawn) => drawn.shapes.filter((s) => s.t === 'text');
const notes = (drawn) => texts(drawn).filter((s) => s.muted || s.tone === TONES.amber).filter((s) => s.text !== 'total');
const named = (drawn) => texts(drawn).filter((s) => !s.muted && !s.tone && s.anchor !== 'middle');
const all = { other: 0, most: 0 };
const valueOf = (input, id) => Number(input.items.find((item) => item.id === id).fields.value);
const shownOf = (input) => input.items.filter((item) => Number(item.fields.value) > 0);
const totalOf = (input) => shownOf(input).reduce((sum, item) => sum + Number(item.fields.value), 0);
const rectOf = (s) => {
  const w = textWidth(s.text, s.size ?? TYPE.text);
  const left = s.x - (s.anchor === 'end' ? w : s.anchor === 'middle' ? w / 2 : 0);
  return { x: left, y: s.y - (s.size ?? TYPE.text) * 0.8, w, h: (s.size ?? TYPE.text) * 1.05 };
};
/** How near a run of points comes to a point, sampled along each run. */
const nearest = (points, [cx, cy]) => Math.min(...points.slice(1).flatMap(([px, py], k) => {
  const [qx, qy] = points[k];
  return Array.from({ length: 41 }, (_, n) => Math.hypot(qx + ((px - qx) * n) / 40 - cx, qy + ((py - qy) * n) / 40 - cy));
}));
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/** The pie's own centre: where most wedges stand (an exploded one stands off it). */
const centreOf = (list) => {
  const count = (w) => list.filter((o) => o.cx === w.cx && o.cy === w.cy).length;
  const most = [...list].sort((a, b) => count(b) - count(a))[0];
  return [most.cx, most.cy];
};

/** Many thin slices crowding one side, one at zero, one that is not a number, one not a card. */
const busy = {
  items: [['compute', 52], ['storage', 21], ['egress', 9], ['logs', 3], ['dns', 1.2], ['secrets', 0.6], ['queues', 0.3], ['backups', 2], ['free', 0], ['later', 'tbd']]
    .map(([id, value]) => ({ id, title: id[0].toUpperCase() + id.slice(1), fields: { value } })).concat([{ id: 'extra', title: 'Extra', card: false, fields: { value: 4 } }])
};

test('the kind names its convention and declares its vocabulary', () => {
  assert.match(kind.standard, /ONS/);
  assert.deepEqual(Object.keys(kind.fields), ['value']);
  for (const key of ['other', 'most', 'labels', 'show', 'explode', 'total', 'donut', 'keep']) assert.ok(key in kind.options, `option ${key}`);
});

test('wedges run from 12 o\'clock clockwise without a gap, sum to 2π, and each angle is its value\'s share', () => {
  for (const input of [{ ...sample, options: { ...all } }, { ...busy, options: all }]) {
    const list = wedges(scene('pie', input));
    assert.equal(list.length, shownOf(input).length);
    assert.equal(list[0].a0, 0);
    list.forEach((w, k) => {
      if (k) assert.equal(w.a0, list[k - 1].a1, 'each wedge starts where the one before ends');
      const id = w.ref ?? 'extra';
      assert.ok(Math.abs((w.a1 - w.a0) / TAU - valueOf(input, id) / totalOf(input)) < 1e-9, `${id}'s angle is its share`);
    });
    assert.ok(Math.abs(list.reduce((sum, w) => sum + (w.a1 - w.a0), 0) - TAU) < 1e-9);
  }
});

test('largest first by default; with keep, in the items\' own order', () => {
  const sizes = (input) => wedges(scene('pie', input)).map((w) => w.a1 - w.a0);
  const sorted = sizes({ ...busy, options: all });
  assert.deepEqual(sorted, [...sorted].sort((a, b) => b - a));
  const kept = wedges(scene('pie', { ...busy, options: { ...all, keep: true } })).map((w) => w.ref ?? 'extra');
  assert.deepEqual(kept, shownOf(busy).map((item) => item.id));
});

test('small parts merge into a grey "Other" wedge, last, with no ref, and a note names each part in it', () => {
  const drawn = scene('pie', busy);
  const list = wedges(drawn);
  assert.ok(list.length <= kind.options.most, 'no more wedges than the cap');
  const other = list.at(-1);
  assert.equal(other.tone, 'grey');
  assert.equal(other.ref, undefined);
  assert.ok(named(drawn).some((s) => s.text.startsWith('Other · ')), 'the Other wedge is labelled');
  const merged = ['backups', 'dns', 'secrets', 'queues'];
  const share = merged.reduce((sum, id) => sum + valueOf(busy, id), 0) / totalOf(busy);
  assert.ok(Math.abs((other.a1 - other.a0) / TAU - share) < 1e-9, 'Other is the merged parts\' share');
  assert.ok(list.every((w) => !merged.includes(w.ref)), 'a merged part has no wedge of its own');
  const note = notes(drawn).find((s) => s.text.startsWith('Other:'));
  for (const id of merged) assert.ok(note.text.includes(busy.items.find((item) => item.id === id).title), `the note names ${id}`);
  const sizes = list.slice(0, -1).map((w) => w.a1 - w.a0);
  assert.deepEqual(sizes, [...sizes].sort((a, b) => b - a), 'the rest largest first, Other after them');
  assert.ok(list.every((w, k) => k === list.length - 1 || w.tone !== 'grey'), 'grey is kept for Other');
});

test('a part under the threshold alone keeps its wedge; the cap merges the smallest so the wedges fit it', () => {
  const lone = { items: [['a', 50], ['b', 30], ['c', 18], ['d', 2]].map(([id, value]) => ({ id, title: id, fields: { value } })) };
  assert.ok(wedges(scene('pie', lone)).some((w) => w.ref === 'd'), 'one small part is not hidden in an Other of one');
  const capped = scene('pie', { ...lone, options: { other: 0, most: 3 } });
  assert.deepEqual(wedges(capped).map((w) => w.ref), ['a', 'b', undefined]);
  assert.deepEqual(wedges(scene('pie', { ...busy, options: { other: 0.05, most: 0 } })).map((w) => w.ref), ['compute', 'storage', 'egress', undefined], 'every part under 5% in Other');
});

test('each wedge stands for its item; one that is not a card has no ref', () => {
  const list = wedges(scene('pie', { ...busy, options: all }));
  assert.deepEqual(list.map((w) => w.ref).filter(Boolean).sort(), shownOf(busy).filter((item) => item.card !== false).map((item) => item.id).sort());
  assert.equal(list.filter((w) => !w.ref).length, 1);
});

test('every wedge is named with its percent, its value, or both', () => {
  for (const input of [{ ...sample, options: all }, { ...busy, options: all }]) {
    const words = texts(scene('pie', input)).map((s) => s.text);
    for (const item of shownOf(input)) assert.ok(words.includes(`${item.title} · ${piePercent(Number(item.fields.value) / totalOf(input))}`), `${item.title} is named with its percent`);
  }
  const words = (show) => texts(scene('pie', { ...busy, options: { ...all, show } })).map((s) => s.text);
  assert.ok(words('value').includes('Compute · 52'));
  assert.ok(words('both').includes(`Compute · 52 (${piePercent(52 / totalOf(busy))})`));
  assert.deepEqual([0.45, 0.125, 0.004, 0.996, 1].map(piePercent), ['45%', '13%', '<1%', '>99%', '100%']);
});

test('no label sits on another or on the pie; every leader starts at its wedge\'s rim and stays outside the pie', () => {
  for (const input of [sample, busy, { ...busy, options: { ...all, donut: 0.5 } }, { ...busy, options: { explode: 'compute,storage' } }]) {
    const drawn = scene('pie', input);
    const list = wedges(drawn);
    const [cx, cy] = centreOf(list);
    const r = list[0].r;
    const boxes = texts(drawn).map(rectOf);
    boxes.forEach((a, k) => boxes.slice(k + 1).forEach((b) => assert.ok(!overlap(a, b), 'two labels overlap')));
    for (const box of named(drawn).map(rectOf)) assert.ok(box.x >= cx + r || box.x + box.w <= cx - r, 'a name stands beside the pie');
    for (const line of drawn.shapes.filter((s) => s.t === 'line')) {
      const own = list.find((w) => Math.abs(Math.hypot(line.points[0][0] - w.cx, line.points[0][1] - w.cy) - r) < 1e-6);
      assert.ok(own, 'a leader starts on its wedge\'s rim');
      assert.ok(nearest(line.points, [own.cx, own.cy]) >= r - 0.5 && nearest(line.points, [cx, cy]) >= r - 0.5, 'a leader crosses the pie');
    }
    const bottom = Math.max(...list.map((w) => w.cy + w.r), ...named(drawn).map((s) => s.y));
    assert.ok(notes(drawn).every((s) => s.y > bottom), 'notes under the chart');
  }
});

test('an exploded wedge moves out along its middle by a tenth of the radius; the others stay', () => {
  const drawn = scene('pie', { ...busy, options: { ...all, explode: 'storage' } });
  const list = wedges(drawn);
  const [cx, cy] = centreOf(list);
  const out = list.filter((w) => w.cx !== cx || w.cy !== cy);
  assert.deepEqual(out.map((w) => w.ref), ['storage']);
  const mid = (out[0].a0 + out[0].a1) / 2;
  assert.ok(Math.abs(out[0].cx - cx - Math.sin(mid) * out[0].r * 0.1) < 1e-9 && Math.abs(out[0].cy - cy + Math.cos(mid) * out[0].r * 0.1) < 1e-9);
  const own = wedges(scene('pie', sample));
  const [sx, sy] = centreOf(own);
  assert.deepEqual(own.filter((w) => w.cx !== sx || w.cy !== sy).map((w) => w.ref), [sample.options.explode], 'the sample explodes its one wedge');
});

test('with labels: \'legend\', a key beside the pie: a swatch in each wedge\'s colour and its words, in the wedges\' order; no leaders', () => {
  const drawn = scene('pie', { ...busy, options: { labels: 'legend' } });
  const list = wedges(drawn);
  assert.equal(drawn.shapes.filter((s) => s.t === 'line').length, 0);
  const swatches = drawn.shapes.filter((s) => s.t === 'area');
  assert.deepEqual(swatches.map((s) => s.tone), list.map((w) => w.tone));
  swatches.forEach((s, k) => assert.ok(k === 0 || s.y > swatches[k - 1].y, 'top to bottom'));
  assert.ok(swatches.every((s) => s.x > list[0].cx + list[0].r), 'beside the pie');
  const words = texts(drawn).filter((s) => swatches.some((w) => Math.abs(s.y - (w.y + w.h / 2) - TYPE.text * 0.35) < 1e-6));
  assert.equal(words.length, list.length, 'each swatch has its words');
});

test('a donut is a ring with the total and its unit in its hole: the stated total when there is one', () => {
  const drawn = scene('pie', sample);
  const list = wedges(drawn);
  assert.ok(list.every((w) => w.r0 > 0 && w.r0 < w.r));
  const [cx, cy] = centreOf(list);
  const total = texts(drawn).find((s) => s.text === `${totalOf(sample)} h`);
  assert.ok(total, 'the total is written with its unit');
  assert.ok(Math.abs(total.x - cx) < 1e-6 && Math.abs(total.y - cy) < list[0].r0, 'in the hole');
  assert.ok(texts(scene('pie', { ...sample, options: { ...sample.options, total: 45 } })).some((s) => s.text === '45 h'), 'a stated total');
  assert.ok(wedges(scene('pie', { ...sample, options: { donut: 0 } })).every((w) => !w.r0), 'donut 0 is a whole pie');
  assert.equal(pieAmount(4.5, 'h'), '4.5 h');
  assert.ok(texts(drawn).some((s) => s.text === 'Tests · 9 h (22%)') && notes(drawn).some((s) => s.text.includes('Admin (0.75 h)')), 'values carry the unit');
});

test('the sample keeps to ONS: no more than six wedges, largest first from 12, "Other" last, one complete whole', () => {
  const drawn = scene('pie', sample);
  const list = wedges(drawn);
  assert.ok(list.length <= 6);
  assert.equal(list.at(-1).tone, 'grey', 'Other last');
  const sizes = list.slice(0, -1).map((w) => w.a1 - w.a0);
  assert.deepEqual(sizes, [...sizes].sort((a, b) => b - a));
  assert.ok(!(Number(sample.options.total) > totalOf(sample)), 'no stated total the parts fall short of');
  assert.ok(!notes(drawn).some((s) => s.tone === TONES.amber), 'nothing to warn of');
  assert.ok(!drawn.shapes.some((s) => s.t === 'poly'), 'no hatched wedge');
});

test('a stated total the parts fall short of: a hatched "Unaccounted" wedge placed by size, counted toward the cap, Other still last, and an amber warning', () => {
  const short = scene('pie', { ...busy, options: { ...all, total: 100 } });
  const rest = wedges(short).find((w) => w.tone === 'ground');
  assert.ok(rest && !rest.ref, 'one wedge for the gap, standing for no card');
  assert.ok(Math.abs((rest.a1 - rest.a0) / TAU - (100 - totalOf(busy)) / 100) < 1e-9, 'the gap is its share of the total');
  const sizes = wedges(short).map((w) => w.a1 - w.a0);
  assert.deepEqual(sizes, [...sizes].sort((a, b) => b - a), 'placed by its size among the parts');
  const marks = short.shapes.filter((s) => s.t === 'poly');
  assert.ok(marks.length > 3 && marks.every((s) => s.tone === 'muted'), 'hatched and outlined in the light muted tone, not Other\'s grey');
  const reach = (s) => Math.max(...s.points.map(([x, y]) => Math.hypot(x - rest.cx, y - rest.cy)));
  assert.ok(marks.every((s) => reach(s) <= rest.r), 'the hatch stays inside its wedge');
  assert.ok(notes(short).find((s) => s.tone === TONES.amber).text.startsWith(`Incomplete: the parts add to ${totalOf(busy)} of a stated total of 100`));
  const week = scene('pie', { ...sample, options: { ...sample.options, total: 45 } });
  const list = wedges(week);
  assert.equal(list.length, 6, 'Unaccounted counts toward the six');
  assert.equal(list.at(-1).tone, 'grey', 'Other last, after Unaccounted');
  assert.deepEqual(list.map((w) => w.ref).filter(Boolean), ['pie-build', 'pie-tests', 'pie-review', 'pie-preview'], 'Docs joins Other to make room');
  assert.ok(notes(week).some((s) => s.text === 'Other: Docs (2.5 h), Stand-ups (1 h), Admin (0.75 h).'));
  const key = scene('pie', { ...sample, options: { labels: 'legend', total: 45 } });
  assert.ok(key.shapes.filter((s) => s.t === 'poly').length > wedges(key).length, 'the key\'s swatch is hatched too');
  const over = scene('pie', { ...busy, options: { ...all, total: 50 } });
  const warning = notes(over).find((s) => s.tone === TONES.amber);
  assert.ok(warning && /more than the total of 50/.test(warning.text));
  assert.equal(wedges(over).length, shownOf(busy).length, 'no Unaccounted wedge');
});

test('values below 0 have no wedge and are warned of; zeros and non-numbers are noted; nothing above 0 cannot be drawn', () => {
  const items = [...busy.items, { id: 'refund', title: 'Refund', fields: { value: -5 } }];
  const drawn = scene('pie', { items, options: all });
  assert.ok(!wedges(drawn).some((w) => w.ref === 'refund'));
  const warning = notes(drawn).find((s) => s.tone === TONES.amber);
  assert.ok(warning && /Refund \(-5\) is below 0/.test(warning.text));
  const words = notes(drawn).map((s) => s.text).join(' ');
  assert.ok(/value 0: Free/.test(words) && /no number for its value: Later/.test(words));
  assert.match(texts(scene('pie', { items: [{ id: 'z', fields: { value: 0 } }, { id: 'n', fields: { value: -2 } }] }))[0].text, /could not be drawn: no item has a value above 0/);
});
