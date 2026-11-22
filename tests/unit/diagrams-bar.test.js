// The bar kind: bars from a zero baseline never cut, grouped or stacked or 100% stacked, error bars that say what they show, notes under the chart.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, scene } from '../../diagrams/index.js';
import { axesNice, axesRoom, axesWrap } from '../../diagrams/kinds/axes.js';
import { textWidth } from '../../diagrams/scene.js';

const sample = KINDS.find((kind) => kind.name === 'bar').sample;
const bars = (drawn) => drawn.shapes.filter((s) => s.t === 'area' && s.ref);
const texts = (drawn) => drawn.shapes.filter((s) => s.t === 'text');
const notes = (drawn) => texts(drawn).filter((s) => s.tone === 'muted').map((s) => s.text).join(' ');
const whiskers = (drawn) => drawn.shapes.filter((s) => s.t === 'line' && s.ends?.[0] === 'bar');
const ticksOf = (drawn) => texts(drawn).filter((s) => s.muted).map((s) => ({ value: Number(s.text.replace('k', 'e3').replace('%', '')), text: s.text, at: s.y - s.size * 0.35, x: s.x }));
const near = (a, b, why) => assert.ok(Math.abs(a - b) < 0.01, `${why}: ${a} against ${b}`);
const regions = [['North', 42, -8], ['South', -17, 12], ['East', 63, 25], ['West', 5, -30]];
const signed = { items: regions.map(([title, a, b], k) => ({ id: `r${k}`, title, fields: { a, b } })), options: { series: 'a, b' } };
const parts = [['Board', 120, 60, 20], ['Sandbox', 80, 90, 30], ['API', 40, 20, 70]];
const stack = (mode, horizontal = false) => ({ items: parts.map(([title, a, b, c], k) => ({ id: `p${k}`, title, fields: { a, b, c } })), options: { series: ['a', 'b', 'c'], stack: mode, horizontal } });

/** The box a text takes, near enough to tell whether two overlap. */
const boxOf = (s) => {
  const lines = String(s.text).split('\n');
  const [w, h] = [Math.max(...lines.map((line) => textWidth(line, s.size))), lines.length * s.size * 1.3];
  const left = s.x - { start: 0, middle: w / 2, end: w }[s.anchor ?? 'start'];
  return s.rotate ? { x: s.x - s.size, y: s.y - w / 2, w: s.size, h: w } : { x: left, y: s.y - s.size * 0.8, w, h };
};
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test('every bar starts at the zero tick, its length in proportion to its value', () => {
  const drawn = scene('bar', sample);
  const zero = ticksOf(drawn).find((tick) => tick.value === 0);
  assert.ok(zero, 'the value axis has a 0 tick');
  const values = sample.items.flatMap((item) => ['2025', '2026'].map((name) => item.fields[name]));
  assert.equal(bars(drawn).length, values.length);
  const per = bars(drawn)[0].h / values[0];
  bars(drawn).forEach((bar, k) => {
    near(bar.y + bar.h, zero.at, `bar ${k} stands on the baseline`);
    near(bar.h / values[k], per, `bar ${k} is as long as its value`);
  });
  const base = drawn.shapes.find((s) => s.t === 'line' && s.tone === 'muted');
  near(base.points[0][1], zero.at, 'the baseline is drawn at zero');
});

test('values far from zero still stand on zero; a min other than 0 is refused and the chart says so', () => {
  const items = [1000, 1010, 1020].map((value, k) => ({ id: `v${k}`, title: `C${k}`, fields: { value } }));
  for (const options of [{}, { min: 950 }]) {
    const drawn = scene('bar', { items, options });
    const ticks = ticksOf(drawn);
    assert.equal(Math.min(...ticks.map((tick) => tick.value)), 0);
    const zero = ticks.find((tick) => tick.value === 0);
    bars(drawn).forEach((bar, k) => near(bar.h / (1000 + 10 * k), bars(drawn)[0].h / 1000, `bar ${k}`));
    bars(drawn).forEach((bar) => near(bar.y + bar.h, zero.at, 'on the baseline'));
    assert.equal(/not 950: .*never cut short or broken/.test(notes(drawn)), options.min === 950, 'the refusal is said only when a min was asked for');
  }
});

test('below zero, bars hang from the same baseline; across, they grow along x from it', () => {
  for (const horizontal of [false, true]) {
    const drawn = scene('bar', { ...signed, options: { ...signed.options, horizontal } });
    const values = regions.flatMap(([, a, b]) => [a, b]);
    const zero = ticksOf(drawn).find((tick) => tick.value === 0);
    const base = drawn.shapes.find((s) => s.t === 'line' && s.tone === 'muted').points[0][horizontal ? 0 : 1];
    near(base, horizontal ? zero.x : zero.at, 'the baseline stands at the 0 tick');
    const span = (bar) => (horizontal ? [bar.x, bar.x + bar.w] : [bar.y + bar.h, bar.y]);
    bars(drawn).forEach((bar, k) => {
      const [start, end] = span(bar);
      near(values[k] < 0 ? end : start, base, `bar ${k} meets zero`);
      near(Math.abs(end - start) / Math.abs(values[k]), Math.abs(span(bars(drawn)[0])[1] - span(bars(drawn)[0])[0]) / Math.abs(values[0]), `bar ${k} in proportion`);
    });
  }
});

test('tick values are nice numbers, whole steps of 1, 2, 2.5 or 5 times a power of ten, reaching past the data', () => {
  for (const [low, high] of [[0, 188], [-30, 63], [0, 0.73], [1000, 1020], [-5270, 19530], [0, 4.2e6], [12, 12]]) {
    const scale = axesNice(low, high, 5, true);
    const power = 10 ** Math.floor(Math.log10(scale.step));
    assert.ok([1, 2, 2.5, 5].some((m) => Math.abs(scale.step / power - m) < 1e-9), `step ${scale.step}`);
    assert.ok(scale.lo <= Math.min(0, low) && scale.hi >= Math.max(0, high), `${low}…${high} within ${scale.lo}…${scale.hi}`);
    assert.ok(scale.ticks.includes(0), `${low}…${high} has a 0 tick`);
    for (const tick of scale.ticks) assert.ok(Math.abs(tick / scale.step - Math.round(tick / scale.step)) < 1e-9, `${tick} is a whole step`);
  }
  assert.deepEqual(axesNice(0, 188, 5, true).ticks, [0, 50, 100, 150, 200]);
});

test('series get their own tones and a legend; one series needs none', () => {
  const drawn = scene('bar', sample);
  const [first, second] = [bars(drawn).filter((_, k) => k % 2 === 0), bars(drawn).filter((_, k) => k % 2 === 1)];
  assert.ok(first.every((bar) => bar.tone === 0) && second.every((bar) => bar.tone === 1), 'each series keeps one tone');
  for (const [name, tone] of [['2025', 0], ['2026', 1]]) {
    assert.ok(texts(drawn).some((s) => s.text === name), `the legend names ${name}`);
    assert.ok(drawn.shapes.some((s) => s.t === 'area' && !s.ref && s.tone === tone), `the legend shows ${name}'s tone`);
  }
  const single = scene('bar', { items: [{ id: 'a', title: 'A', fields: { value: 3 } }, { id: 'b', title: 'B', fields: { value: 5 } }] });
  assert.ok(!single.shapes.some((s) => s.t === 'area' && !s.ref), 'no legend for one series');
});

test('each bar carries its value past its error bar, all to the same places, and stands for its item; the axes carry their names and unit', () => {
  const drawn = scene('bar', sample);
  bars(drawn).forEach((bar, k) => {
    const item = sample.items[Math.floor(k / 2)];
    assert.equal(bar.ref, item.id);
    const value = item.fields[k % 2 ? '2026' : '2025'].toFixed(1);
    const cap = whiskers(drawn).find((s) => Math.abs(s.points[0][0] - (bar.x + bar.w / 2)) < 0.01);
    assert.ok(texts(drawn).some((s) => s.text === value && Math.abs(s.x - (bar.x + bar.w / 2)) < 0.01 && s.y < Math.min(...cap.points.map(([, y]) => y))), `${value} over its bar and its error bar`);
  });
  assert.ok(texts(drawn).some((s) => s.text === 'Mean satisfaction (score 0–10)' && s.rotate === -90), 'the value axis title carries the unit');
  assert.ok(texts(drawn).some((s) => s.text === 'Quarter'), 'the category axis has its title');
  const si = scene('bar', { ...sample, options: { ...sample.options, units: 'solidus' } });
  assert.ok(texts(si).some((s) => s.text === 'Mean satisfaction / (score 0–10)'), 'the SI form, a compound unit in brackets');
});

test('error bars run from value less error to value plus it, and the note says what they show', () => {
  const drawn = scene('bar', sample);
  const zero = ticksOf(drawn).find((tick) => tick.value === 0);
  const ten = ticksOf(drawn).find((tick) => tick.value === 10);
  const at = (value) => zero.at + ((ten.at - zero.at) * value) / 10;
  assert.equal(whiskers(drawn).length, 8);
  bars(drawn).forEach((bar, k) => {
    const item = sample.items[Math.floor(k / 2)];
    const [value, error] = k % 2 ? [item.fields[2026], item.fields.ci2026] : [item.fields[2025], item.fields.ci2025];
    const cap = whiskers(drawn).find((s) => Math.abs(s.points[0][0] - (bar.x + bar.w / 2)) < 0.01);
    near(Math.max(...cap.points.map(([, y]) => y)), at(value - error), `${item.id} low end`);
    near(Math.min(...cap.points.map(([, y]) => y)), at(value + error), `${item.id} high end`);
  });
  assert.match(notes(drawn), /Error bars show the 95% confidence interval of the mean/);
  const unsaid = scene('bar', { ...sample, options: { ...sample.options, errorMeaning: '' } });
  assert.match(notes(unsaid), /what they show .* was not stated/);
});

test('stacked bars put the parts end to end, the total at the tip; parts below zero hang under it and a diamond marks the net', () => {
  for (const horizontal of [false, true]) {
    const drawn = scene('bar', stack('stacked', horizontal));
    assert.equal(bars(drawn).length, 9);
    parts.forEach(([, a, b, c], j) => {
      const mine = bars(drawn).filter((bar) => bar.ref === `p${j}`);
      const long = (bar) => (horizontal ? bar.w : bar.h);
      near(long(mine[1]) / b, long(mine[0]) / a, `p${j} parts in proportion`);
      const [ends, starts] = horizontal ? [mine.map((bar) => bar.x + bar.w), mine.map((bar) => bar.x)] : [mine.map((bar) => bar.y), mine.map((bar) => bar.y + bar.h)];
      near(starts[1], ends[0], `p${j}: the second part starts where the first ends`);
      assert.ok(texts(drawn).some((s) => s.text === String(a + b + c)), `p${j}'s total is said`);
    });
  }
  const mixed = scene('bar', { ...signed, options: { ...signed.options, stack: 'stacked' } });
  const nets = mixed.shapes.filter((s) => s.t === 'dot' && s.shape === 'diamond' && s.x !== undefined && !s.ref);
  assert.equal(nets.length, 4, 'a diamond at the net of each of the three stacks both sides of zero, and one in the legend');
  assert.ok(texts(mixed).some((s) => s.text === '88'), 'East, all above zero, says its total at its tip');
  assert.ok(texts(mixed).some((s) => s.text === 'Net total'));
});

test('100% stacked bars all reach exactly 100%, ticks say %, and parts below zero are refused plainly', () => {
  const drawn = scene('bar', stack('percent'));
  const ticks = ticksOf(drawn);
  assert.ok(ticks.every((tick) => tick.text.endsWith('%')) && ticks.at(-1).value === 100);
  const [zero, full] = [ticks.find((tick) => tick.value === 0).at, ticks.find((tick) => tick.value === 100).at];
  parts.forEach((_, j) => {
    const mine = bars(drawn).filter((bar) => bar.ref === `p${j}`);
    near(Math.min(...mine.map((bar) => bar.y)), full, `p${j} reaches 100%`);
    near(Math.max(...mine.map((bar) => bar.y + bar.h)), zero, `p${j} starts at 0%`);
  });
  assert.ok(texts(drawn).some((s) => s.text === '60%' && s.tone === 'ground'), 'Board\'s first part says 60% inside it');
  assert.ok(texts(drawn).some((s) => s.text === 'Share (% of total)'), 'the axis says it is a share');
  assert.match(scene('bar', { ...signed, options: { ...signed.options, stack: 'percent' } }).shapes[1].text, /cannot show parts below zero/);
});

test('labels off draws no values; error bars are not drawn on stacks, and the chart says so', () => {
  const bare = scene('bar', { ...sample, options: { ...sample.options, labels: false } });
  assert.ok(!texts(bare).some((s) => /^\d+\.\d$/.test(s.text)), 'no values');
  const stacked = scene('bar', { ...sample, options: { ...sample.options, stack: 'stacked' } });
  assert.equal(whiskers(stacked).length, 0);
  assert.match(notes(stacked), /not drawn on stacked bars/);
});

test('the source and notes stand under the chart, below everything else', () => {
  const drawn = scene('bar', { ...sample, options: { ...sample.options, note: 'Q4 2026 is provisional.' } });
  const foot = texts(drawn).filter((s) => s.tone === 'muted');
  assert.deepEqual(foot.map((s) => s.text.split(' ')[0]).filter((word) => /:$/.test(word)), ['Source:', 'Notes:']);
  const lowest = Math.max(...drawn.shapes.filter((s) => !foot.includes(s)).map((s) => (s.points ? Math.max(...s.points.map(([, y]) => y)) : s.y + (s.h ?? 0))));
  assert.ok(foot.every((s) => s.y > lowest), 'every note is under the chart');
  assert.ok(foot.some((s) => s.text.startsWith('1. Q4 2026')) && foot.some((s) => s.text.startsWith('2. Error bars')), 'several notes are numbered');
});

test('no words overlap, up or across, grouped or stacked', () => {
  for (const input of [sample, { ...signed, options: { ...signed.options, horizontal: true } }, signed, stack('stacked'), stack('percent', true), { ...signed, options: { ...signed.options, stack: 'stacked' } }]) {
    const words = texts(scene('bar', input)).map(boxOf);
    words.forEach((a, i) => words.slice(i + 1).forEach((b) => assert.ok(!overlap(a, b), `${JSON.stringify(a)} and ${JSON.stringify(b)}`)));
  }
});


test('each error bar stands on a dark edge, wider than it, so it reads over a light fill as over the ground', () => {
  for (const horizontal of [false, true]) {
    const drawn = scene('bar', { ...sample, options: { ...sample.options, horizontal } });
    for (const whisker of whiskers(drawn)) {
      const k = drawn.shapes.indexOf(whisker);
      const edges = drawn.shapes.slice(0, k).filter((s) => s.t === 'line' && s.tone === 'ground' && s.width > whisker.width);
      assert.ok(edges.some((s) => JSON.stringify(s.points) === JSON.stringify(whisker.points)), 'an edge under the whisker');
      assert.equal(whisker.tone, 'ink');
      const [a, b] = whisker.points;
      const caps = edges.filter((s) => (horizontal ? s.points[0][0] === s.points[1][0] && Math.abs(s.points[0][1] - a[1]) < 9.01 : s.points[0][1] === s.points[1][1] && Math.abs(s.points[0][0] - a[0]) < 9.01));
      assert.ok(caps.length >= 2 && Math.abs(b[horizontal ? 0 : 1] - a[horizontal ? 0 : 1]) > 1, 'an edge under each cap');
    }
  }
});

test('the sample\'s intervals agree with the replies it states for each quarter', () => {
  const counts = [...sample.options.note.matchAll(/\b\d{3}\b/g)].map(([n]) => Number(n));
  assert.equal(counts.length, 8, 'n for each quarter of each year');
  sample.items.forEach((item, q) => ['2025', '2026'].forEach((year, y) => {
    const [mean, ci, n] = [item.fields[year], item.fields[`ci${year}`], counts[y * 4 + q]];
    const sd = (ci * Math.sqrt(n)) / 1.96;
    assert.ok(sd > 1 && sd <= Math.sqrt(mean * (10 - mean)), `${item.title} ${year}: a standard deviation of ${sd.toFixed(2)} can come from n = ${n}`);
  }));
  assert.ok(!/about/.test(sample.options.source), 'n is stated, not "about"');
});

test('the notes take the frame\'s width, and no note leaves one word alone on its last row', () => {
  const title = 'Bar chart: Satisfaction by quarter, 2025 vs 2026';
  const drawn = scene('bar', { ...sample, title });
  const foot = texts(drawn).filter((s) => s.tone === 'muted');
  assert.ok(foot.some((s) => s.text === '2. Error bars show the 95% confidence interval of the mean.'), 'the error note on one row under a frame that wide');
  assert.ok(Math.max(...foot.map((s) => s.x + textWidth(s.text, s.size))) <= axesRoom(title) + 0.01, 'within the title\'s width');
  for (const width of [240, 300, 360, 420, 480]) {
    const rows = axesWrap('Note: Error bars show the 95% confidence interval of the mean.', width, 15);
    assert.ok(rows.length === 1 || /\s/.test(rows.at(-1)), `at ${width}: ${JSON.stringify(rows)}`);
  }
});
