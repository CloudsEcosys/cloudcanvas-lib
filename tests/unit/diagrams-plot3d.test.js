// The 3D plot kind: facets drawn back to front, a colour map that only grows lighter with z and its colour bar, drop
// lines that reach the floor, a wireframe of the grid's lines only, contours projected on the floor, the default view
// and a sample whose surface hides none of itself, and three axes titled with their units, no words on one another;
// a surface unmarked by its knots; contour levels on plates on their lines, a note on the levels and the dropped
// floor, and a z axis that keeps to the data's range.
import assert from 'node:assert/strict';
import test from 'node:test';
import { inputOf } from '../../diagrams/draw.js';
import { KINDS, scene } from '../../diagrams/index.js';
import { CONSTANTS, p3dModel } from '../../diagrams/kinds/plot3d.js';
import { p3dChain, p3dContours, p3dCross, p3dIndexLevels, p3dInside, p3dLevels, p3dSurface } from '../../diagrams/kinds/plot3d-grid.js';
import { p3dColour, p3dFloorAt, p3dPlateRect, p3dRamp } from '../../diagrams/kinds/plot3d-space.js';
import { TYPE, textWidth } from '../../diagrams/scene.js';

const kind = KINDS.find((each) => each.name === 'plot3d');
const surface = kind.sample;
const scatter = { ...surface, options: { view: 'scatter' } };
const wire = { ...surface, options: { view: 'wireframe' } };
const rad = (deg) => (deg * Math.PI) / 180;
const [YAW, PITCH] = [rad(kind.options.yaw), rad(kind.options.pitch)];
const byId = new Map(surface.items.map((item) => [item.id, item.fields]));
const modelOf = (input) => p3dModel(inputOf(kind, input));
const lightness = (hex) => {
  const linear = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
};
const unit = (dom, v) => ((v - dom.low) / (dom.high - dom.low)) * 2 - 1;
/** How far a place is from the viewer, worked out here from the view's angles, independently of the kind's projection. */
const depthOf = (model, { x, y, z }) => (unit(model.dom.x, x) * Math.sin(YAW) + unit(model.dom.y, y) * Math.cos(YAW)) * Math.cos(PITCH) - unit(model.dom.z, z) * CONSTANTS.P3D_SIZE.rise * Math.sin(PITCH);
const signedArea = (pts) => pts.reduce((sum, [x, y], k) => sum + x * pts[(k + 1) % pts.length][1] - pts[(k + 1) % pts.length][0] * y, 0) / 2;
const isMeasure = (s) => s.t === 'text' && s.muted && /^-?[0-9.]+$/.test(s.text);

test('the default view is MATLAB\'s 3-D view (azimuth −37.5°, elevation 30°), and the kind declares its vocabulary', () => {
  assert.equal(kind.options.yaw, 37.5);
  assert.equal(kind.options.pitch, 30);
  assert.match(kind.standard, /MATLAB/);
  assert.deepEqual(Object.keys(kind.fields), ['x', 'y', 'z']);
  for (const key of ['view', 'contours', 'xUnit', 'yUnit', 'zUnit']) assert.ok(key in kind.options, `option ${key}`);
});

test('the sample\'s surface hides none of itself: every facet faces the viewer, where the old sample folded a ridge over a trough', () => {
  const facing = (input) => p3dSurface(modelOf(input)).map((f) => Math.sign(signedArea(f.points)));
  const now = facing(surface);
  assert.equal(now.length, 64);
  assert.ok(now.every((s) => s === now[0]), 'no facet of the sample is seen from behind');
  const steps = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2];
  const old = steps.flatMap((x) => steps.map((y) => ({ id: `o${x},${y}`, fields: { x, y, z: Math.round(Math.sin(x) * Math.cos(y) * 100) / 100 } })));
  const folds = facing({ items: old, options: { view: 'surface', yaw: 35, pitch: 25 } });
  assert.ok(folds.some((s) => s !== folds[0]), 'z = sin x · cos y over ±2, seen from yaw 35°, pitch 25°, folds over itself');
});

test('surface facets are drawn back to front, the scene in the same order', () => {
  const model = modelOf(surface);
  const facets = p3dSurface(model);
  const far = facets.map((f) => f.ids.reduce((sum, id) => sum + depthOf(model, { ...byId.get(id), z: model.dom.z.low }), 0));
  far.forEach((d, k) => assert.ok(k === 0 || d <= far[k - 1] + 1e-9, `facet ${k} is no farther than the one before`));
  const filled = scene('plot3d', surface).shapes.filter((s) => s.t === 'poly' && s.fill === 1 && s.points.length === 4).slice(0, facets.length);
  const [dx, dy] = [filled[0].points[0][0] - facets[0].points[0][0], filled[0].points[0][1] - facets[0].points[0][1]];
  facets.forEach((f, k) => {
    assert.equal(filled[k].tone, f.colour);
    f.points.forEach(([x, y], c) => assert.ok(Math.abs(filled[k].points[c][0] - x - dx) < 1e-9 && Math.abs(filled[k].points[c][1] - y - dy) < 1e-9));
  });
});

test('the colour map is monotonic in z: lighter with every step up, never darker', () => {
  const steps = Array.from({ length: 1001 }, (_, k) => p3dRamp(k / 1000));
  steps.forEach((hex) => assert.match(hex, /^#[0-9a-f]{6}$/));
  steps.forEach((hex, k) => assert.ok(k === 0 || lightness(hex) >= lightness(steps[k - 1]), `step ${k} is no darker`));
  assert.ok(lightness(steps.at(-1)) - lightness(steps[0]) > 0.4, 'the map spans dark to light');
  const facets = [...p3dSurface(modelOf(surface))].sort((a, b) => a.z - b.z);
  facets.forEach((f, k) => assert.ok(k === 0 || lightness(f.colour) >= lightness(facets[k - 1].colour), 'a higher facet is no darker'));
});

test('a grid view has a colour bar from the data\'s lowest z to its highest, titled with z, and each item a knot that stands for it', () => {
  for (const input of [surface, wire]) {
    const drawn = scene('plot3d', input);
    const strip = drawn.shapes.filter((s) => s.t === 'poly' && s.fill === 1 && s.width === 0.6);
    assert.equal(strip.length, CONSTANTS.P3D_SIZE.steps);
    assert.ok(strip.at(-1).points[0][1] < strip[0].points[0][1], 'higher z higher up the bar');
    assert.ok(drawn.shapes.some((s) => s.t === 'text' && s.weight === 600 && s.text === 'z' && s.x === strip[0].points[0][0]), 'the bar is titled');
    const refs = drawn.shapes.filter((s) => s.ref).map((s) => s.ref).sort();
    assert.deepEqual(refs, surface.items.map((item) => item.id).sort());
  }
  assert.ok(!scene('plot3d', scatter).shapes.some((s) => s.t === 'poly' && s.fill === 1), 'a scatter has no colour bar');
});

test('a wireframe is the grid\'s lines only: one per pair of neighbours, coloured by their mean height, drawn far to near', () => {
  const model = modelOf(wire);
  const drawn = scene('plot3d', wire);
  assert.ok(!drawn.shapes.some((s) => s.t === 'poly' && s.fill === 1 && s.width !== 0.6), 'no filled facet');
  const colours = new Set(surface.items.flatMap((a) => surface.items.map((b) => p3dColour(model, (a.fields.z + b.fields.z) / 2))));
  const lines = drawn.shapes.filter((s) => s.t === 'poly' && s.width === 2 && colours.has(s.tone));
  assert.equal(lines.length, 2 * 9 * 8, 'every neighbouring pair joined once');
  const knots = drawn.shapes.filter((s) => s.t === 'dot' && s.ref);
  assert.equal(knots.length, 81);
  knots.forEach((k) => assert.equal(k.tone, p3dColour(model, byId.get(k.ref).z), 'a knot takes its height\'s colour'));
  const first = drawn.shapes.indexOf(lines[0]);
  assert.ok(knots.every((k) => drawn.shapes.indexOf(k) > first), 'knots over the lines');
});

test('contours lie on the floor, dropped below the data, at levels strictly inside its range', () => {
  const model = modelOf(surface);
  const zs = surface.items.map((item) => item.fields.z);
  assert.ok(model.dom.z.low < Math.min(...zs), 'the floor is below the lowest point');
  assert.deepEqual(model.dom.c, modelOf({ ...surface, options: { view: 'surface' } }).dom.z, 'colours keep the data\'s own scale');
  const contours = p3dContours(model);
  const levels = [...new Set(contours.map((c) => c.level))];
  assert.ok(levels.length >= 5 && levels.every((v) => v > Math.min(...zs) && v < Math.max(...zs)));
  contours.forEach((c) => assert.equal(c.tone, p3dColour(model, c.level), 'a contour takes its level\'s colour'));
  // Over the slope z = y + 0.1, the contour at each level runs straight along the floor's line y = level − 0.1.
  const steps = [-1, -0.5, 0, 0.5, 1];
  const slope = modelOf({ items: steps.flatMap((x) => steps.map((y) => ({ id: `s${x},${y}`, fields: { x, y, z: y + 0.1 } }))), options: { view: 'surface', contours: true } });
  assert.ok(p3dContours(slope).length >= 3);
  for (const c of p3dContours(slope)) {
    const [a, b] = [p3dFloorAt(slope, -1, c.level - 0.1), p3dFloorAt(slope, 1, c.level - 0.1)];
    c.points.forEach(([x, y]) => assert.ok(Math.abs((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) < 1e-6, `level ${c.level} on its line of the floor`));
  }
  assert.equal(scene('plot3d', { ...surface, options: { view: 'surface' } }).shapes.filter((s) => 'level' in s).length, 0, 'no contours unless asked');
  assert.equal(scene('plot3d', { ...scatter, options: { view: 'scatter', contours: true } }).shapes.filter((s) => 'level' in s).length, 0, 'a scatter has no contours');
});

test('contours of a peak close into rings; a saddle cell cuts off its two low corners when its middle is high', () => {
  const peak = [-1, 0, 1].flatMap((x) => [-1, 0, 1].map((y) => ({ id: `k${x}${y}`, fields: { x, y, z: x === 0 && y === 0 ? 1 : 0 } })));
  const rings = p3dContours(modelOf({ items: peak, options: { view: 'surface', contours: true } }));
  assert.ok(rings.length > 0);
  rings.forEach((c) => assert.deepEqual(c.points[0], c.points.at(-1), 'a ring closes'));
  const corner = (x, y, z) => ({ x, y, z });
  const cell = { i: 0, j: 0, corners: [corner(0, 0, 1), corner(1, 0, 0), corner(1, 1, 1), corner(0, 1, 0)] };
  const cuts = p3dCross(cell, 0.25);
  assert.equal(cuts.length, 2);
  const near = (seg, [x, y]) => seg.every((p) => Math.hypot(p.x - x, p.y - y) < 0.8);
  assert.ok(cuts.some((seg) => near(seg, [1, 0])) && cuts.some((seg) => near(seg, [0, 1])), 'the low corners are cut off');
  const runs = p3dChain([[{ key: 'a' }, { key: 'b' }], [{ key: 'c' }, { key: 'b' }], [{ key: 'c' }, { key: 'd' }]]);
  assert.deepEqual(runs.map((run) => run.map((p) => p.key)), [['a', 'b', 'c', 'd']], 'segments join end to end');
});

test('the surface is unmarked: each item\'s knot is faded nearly out in the surface\'s colour, r 2 at most, and still stands for its card', () => {
  const model = modelOf(surface);
  const knots = scene('plot3d', surface).shapes.filter((s) => s.t === 'dot' && s.ref);
  assert.equal(knots.length, 81);
  knots.forEach((k) => assert.ok(k.r <= 2 && k.opacity <= 0.1 && k.tone === p3dColour(model, byId.get(k.ref).z)));
});

test('contour levels carry their values: index levels on plates on their own lines, clear of the surface and of other words', () => {
  const model = modelOf(surface);
  const drawn = scene('plot3d', surface);
  const plates = drawn.shapes.filter((s) => s.t === 'plate');
  const index = p3dIndexLevels(p3dLevels(model));
  assert.deepEqual(index, [-0.5, 0, 0.5], 'every other of seven levels, 0 among them');
  assert.deepEqual(plates.map((s) => s.text).sort(), index.map(String).sort(), 'each index level labelled once');
  const facets = drawn.shapes.filter((s) => s.t === 'poly' && s.fill === 1 && s.points.length === 4 && s.width === 1);
  const lines = drawn.shapes.filter((s) => 'level' in s);
  for (const plate of plates) {
    const own = lines.filter((c) => String(c.level) === plate.text);
    assert.ok(own.some((c) => c.points.some(([x, y]) => Math.hypot(x - plate.x, y - plate.y) < 1e-6)), `${plate.text} sits on its own line`);
    const [l, t, r, b] = p3dPlateRect(plate.text, [plate.x, plate.y]);
    const probes = [[l, t], [r, t], [l, b], [r, b], [plate.x, plate.y]];
    assert.ok(!facets.some((f) => probes.some((p) => p3dInside(p, f.points))), `${plate.text} is not under the surface`);
  }
  assert.deepEqual(p3dIndexLevels([0.2, 0.4, 0.6, 0.8]), [0.2, 0.4, 0.6, 0.8], 'four levels or fewer are all labelled');
});

test('a dropped floor is explained and carries no scale: the z axis and its ticks end at the data\'s low, a note gives the levels', () => {
  const model = modelOf(surface);
  assert.ok(model.dom.z.low < model.dom.c.low);
  const drawn = scene('plot3d', surface);
  const values = drawn.shapes.filter(isMeasure).map((s) => Number(s.text));
  assert.ok(!values.includes(-1.5) && values.filter((v) => v === -2).length === 1, 'no z tick below the data: only the y axis\'s -2 remains');
  const zAxis = drawn.shapes.find((s) => s.t === 'poly' && s.tone === 'muted' && s.width === 1.5 && s.points.length === 2 && Math.abs(s.points[0][0] - s.points[1][0]) < 1e-9 && Math.abs(s.points[0][1] - s.points[1][1]) > 100);
  const span = (unit(model.dom.z, model.dom.c.high) - unit(model.dom.z, model.dom.c.low)) * CONSTANTS.P3D_SIZE.rise * Math.cos(PITCH) * model.scale;
  assert.ok(Math.abs(Math.abs(zAxis.points[1][1] - zAxis.points[0][1]) - span) < 1e-6, 'the z axis runs from the data\'s low to its high');
  const words = drawn.shapes.filter((s) => s.t === 'text' && s.muted).map((s) => s.text).join(' ');
  assert.match(words, /Contours of z on the floor every 0\.25, -0\.75 to 0\.75: the floor is set below the data to hold them, and the surface hides part of them\./);
  const plain = scene('plot3d', { ...surface, options: { view: 'surface' } });
  assert.ok(!plain.shapes.some((s) => s.t === 'plate' || /^Contours/.test(s.text ?? '')), 'no contours, no labels and no note');
});

test('scatter points are drawn far to near, ringed, each with a line dropped straight down to the floor', () => {
  const model = modelOf(scatter);
  const drawn = scene('plot3d', scatter);
  const points = drawn.shapes.filter((s) => s.t === 'dot' && s.ref);
  assert.equal(points.length, surface.items.length);
  assert.ok(points.every((p) => p.ring), 'each point ringed so overlapping points stay apart');
  const order = points.map((p) => depthOf(model, byId.get(p.ref)));
  order.forEach((d, k) => assert.ok(k === 0 || d <= order[k - 1] + 1e-9, 'farther points first'));
  const floor = drawn.shapes.find((s) => s.t === 'poly' && s.closed);
  const zAxis = drawn.shapes.filter((s) => s.t === 'poly' && s.tone === 'muted' && s.width === 1.5 && s.points.length === 2)
    .find((s) => Math.abs(s.points[0][0] - s.points[1][0]) < 1e-9 && Math.abs(s.points[0][1] - s.points[1][1]) > 100);
  const height = Math.abs(zAxis.points[0][1] - zAxis.points[1][1]);
  for (const p of points) {
    const drop = drawn.shapes.find((s) => s.t === 'poly' && s.width === 1 && s.points[0][0] === p.x && s.points[0][1] === p.y);
    assert.ok(drop, `${p.ref} has a drop line`);
    const [bx, by] = drop.points[1];
    assert.ok(Math.abs(bx - p.x) < 1e-9, 'the drop line is upright');
    assert.ok(Math.abs(by - p.y - (height * (unit(model.dom.z, byId.get(p.ref).z) + 1)) / 2) < 1e-6, 'it is as long as the point is high above the floor');
    assert.ok(inside([bx, by], floor.points), `${p.ref}'s drop line ends on the floor`);
    assert.ok(drawn.shapes.some((s) => s.t === 'dot' && !s.ref && s.r < 3 && s.x === bx && s.y === by), 'a mark where it meets the floor');
  }
});

test('three axes titled with their units, tick values, and no words on one another', () => {
  const turned = { ...surface, options: { view: 'wireframe', yaw: 120, pitch: 50, xLabel: 'east', xUnit: 'km', yLabel: 'north', yUnit: 'km', zLabel: 'height', zUnit: 'm', contours: true } };
  for (const input of [surface, scatter, wire, turned]) {
    const drawn = scene('plot3d', input);
    const words = drawn.shapes.filter((s) => s.t === 'text');
    const options = { ...kind.options, ...input.options };
    for (const key of ['x', 'y', 'z']) {
      const title = options[`${key}Unit`] ? `${options[`${key}Label`]} (${options[`${key}Unit`]})` : options[`${key}Label`];
      assert.ok(words.some((s) => s.text === title), `the axis ${title} is titled`);
    }
    assert.ok(words.filter(isMeasure).length >= 9, 'tick values on the axes');
    const boxes = words.map((s) => {
      const w = textWidth(s.text, s.size ?? TYPE.text);
      return { x: s.x - (s.anchor === 'end' ? w : s.anchor === 'middle' ? w / 2 : 0), y: s.y - (s.size ?? TYPE.text) * 0.8, w, h: (s.size ?? TYPE.text) * 1.05 };
    });
    boxes.forEach((a, k) => boxes.slice(k + 1).forEach((b) => assert.ok(!(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h), 'two labels overlap')));
  }
});

test('items without three numbers are left out and named; a grid view off any grid says so', () => {
  const items = [...surface.items, { id: 'odd', title: 'Odd one', fields: { x: 1, y: 'north' } }];
  const note = scene('plot3d', { ...surface, items }).shapes.find((s) => s.t === 'text' && /^Not shown/.test(s.text));
  assert.ok(note && /Odd one/.test(note.text));
  const loose = [[0, 0, 1], [1, 2, 0], [2, 1, 3]].map(([x, y, z], k) => ({ id: `l${k}`, fields: { x, y, z } }));
  assert.match(scene('plot3d', { items: loose, options: { view: 'surface' } }).shapes[1].text, /could not be drawn: a surface needs its items on an x–y grid/);
  assert.match(scene('plot3d', { items: loose, options: { view: 'wireframe' } }).shapes[1].text, /could not be drawn: a wireframe needs its items on an x–y grid/);
  assert.ok(scene('plot3d', { items: loose }).shapes.filter((s) => s.t === 'dot' && s.ref).length === 3, 'the same items draw as a scatter');
});

/** Whether a point is inside (or on the edge of) a convex polygon. */
function inside([x, y], polygon) {
  const sides = polygon.map(([ax, ay], k) => {
    const [bx, by] = polygon[(k + 1) % polygon.length];
    return (bx - ax) * (y - ay) - (by - ay) * (x - ax);
  });
  return sides.every((s) => s >= -1e-6) || sides.every((s) => s <= 1e-6);
}
