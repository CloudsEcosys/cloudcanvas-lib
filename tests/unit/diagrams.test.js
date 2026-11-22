// The diagram library as a whole: every kind is whole, every sample draws, a fault is said plainly, and a card's words stay text.
import assert from 'node:assert/strict';
import test from 'node:test';
import { emptyScene, framed, sceneFault } from '../../diagrams/draw.js';
import { KINDS, scene, svg } from '../../diagrams/index.js';
import { tidyTree } from '../../diagrams/layout.js';
import { svgOf } from '../../diagrams/scene.js';

test('every kind says what it is, what it reads, and has a sample', () => {
  const names = KINDS.map((kind) => kind.name);
  assert.equal(new Set(names).size, names.length, 'kind names are unique');
  for (const kind of KINDS) {
    assert.match(kind.name, /^[a-z][a-z0-9-]*$/, kind.name);
    for (const key of ['title', 'area', 'about']) assert.ok(typeof kind[key] === 'string' && kind[key].length > 2, `${kind.name}.${key}`);
    assert.equal(typeof kind.fields, 'object', `${kind.name}.fields`);
    assert.equal(typeof kind.options, 'object', `${kind.name}.options`);
    for (const key of ['linkFields', 'choices']) assert.ok(kind[key] === undefined || typeof kind[key] === 'object', `${kind.name}.${key}`);
    for (const [field, list] of Object.entries(kind.choices ?? {})) assert.ok(Array.isArray(list) && list.length > 0 && (field in kind.fields || field in (kind.linkFields ?? {}) || field in kind.options), `${kind.name}.choices.${field} is a field's or an option's list of values`);
    assert.ok(kind.sample?.items?.length > 0, `${kind.name} has a sample with items`);
  }
});

test('every sample draws a scene the renderer takes, inside its own bounds, standing only for its own items', () => {
  for (const kind of KINDS) {
    const drawn = scene(kind.name, kind.sample);
    assert.equal(sceneFault(drawn), '', kind.name);
    assert.ok(!drawn.shapes.some((s) => s.t === 'text' && /could not be drawn/.test(s.text)), `${kind.name}: ${drawn.shapes.find((s) => s.t === 'text')?.text}`);
    const ids = new Set(kind.sample.items.map((item) => item.id));
    for (const s of drawn.shapes) if (s.ref) assert.ok(ids.has(s.ref), `${kind.name}: a shape stands for ${s.ref}, which is not one of its items`);
    for (const s of drawn.shapes.filter((one) => ['box', 'area', 'symbol'].includes(one.t))) {
      assert.ok(s.x >= -1 && s.y >= -1 && s.x + s.w <= drawn.w + 1 && s.y + s.h <= drawn.h + 1, `${kind.name}: a ${s.t} at ${s.x},${s.y} ${s.w}×${s.h} is outside ${drawn.w}×${drawn.h}`);
    }
  }
});

test('nothing to draw, or no such kind, is said plainly in the frame', () => {
  assert.deepEqual(scene('org', { items: [] }), emptyScene('nothing to draw yet: name the cards it shows'));
  assert.match(scene('no-such', { items: [{ id: 'a' }] }).shapes[1].text, /no kind of diagram called "no-such"/);
});

test('svg is a diagram drawn whole in its frame, under its title; no such kind is said plainly there', () => {
  const org = KINDS.find((kind) => kind.name === 'org');
  const drawn = svg('org', org.sample, 'Team');
  assert.ok(drawn.startsWith('<svg'), drawn.slice(0, 20));
  assert.equal(drawn, svgOf(framed(scene('org', org.sample), 'Team')));
  const unknown = { items: [{ id: 'a' }] };
  assert.equal(svg('no-such', unknown, 'T'), svgOf(framed(scene('no-such', unknown), 'T')));
  assert.match(svg('no-such', unknown), /no kind of diagram called/);
});

test('what a card says is text in the drawing, never markup', () => {
  const svg = svgOf({ w: 100, h: 100, shapes: [{ t: 'box', x: 0, y: 0, w: 100, h: 60, title: '<script>x</script> & "y"' }] });
  assert.ok(!svg.includes('<script>'));
  assert.match(svg, /&lt;script&gt;x&lt;\/script&gt;/);
  assert.match(svg, /&amp; &quot;y&quot;/);
});

test('a tidy tree never stands a wide parent over what is already at its level, and keeps it over its children', () => {
  const kids = new Map([['r', ['a', 'b']], ['a', ['a1', 'a2']], ['b', ['b1']], ['a1', []], ['a2', []], ['b1', []]]);
  const sizeOf = (id) => ({ w: id === 'b' ? 420 : 120, h: 50 });
  const { at } = tidyTree(['r'], kids, sizeOf);
  const [a, b, b1] = ['a', 'b', 'b1'].map((id) => at.get(id));
  assert.ok(b.x >= a.x + a.w, `b at ${b.x} overlaps a, which ends at ${a.x + a.w}`);
  assert.equal(b.x + b.w / 2, b1.x + b1.w / 2, 'b stands centred over its one child');
});
