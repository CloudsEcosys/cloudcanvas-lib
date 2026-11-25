/**
 * CloudCanvas - NeoTec, LLC, Richard Christopher
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Unit tests for `cloudcanvas-lib/world`: explicit registration, stylesheet
 * discipline, JSON coercion helpers, `cc-slotted`, `section` and `table`
 * archetype widgets (including `totals`), `diagram` across all 20 standard
 * kinds plus live `of` board projection, spatial `formats`, `world-recipe`
 * drag/drop translation, `scene3d` parametric/CAD/shader views, and
 * `integration` invoke events.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { blit, type } from 'cloudcanvas';
import { checkStyleDiscipline } from 'cloudcanvas/style-gates';
import { KINDS } from '../../diagrams/index.js';
import { connect } from '../../plugins/connect.js';
import { registerDisplayTypes } from '../../plugins/types.js';
import { contentOf, setContent, setContents, widgetSpec } from '../../plugins/widget.js';
import {
  DIAGRAM_KINDS,
  DIAGRAM_PICK_EVENT,
  DIAGRAM_TYPE,
  FORMATS,
  INTEGRATION_INVOKE_EVENT,
  INTEGRATION_TYPE,
  RECIPE_DROP_EVENT,
  SCENE_3D_CLS,
  SCENE_3D_KINDS,
  SCENE_3D_TYPE,
  SECTION_TYPE,
  SLOTTED_TYPE,
  TABLE_TYPE,
  WORLD_DEFAULT_CSS,
  WORLD_RECIPE_TYPE,
  WORLD_STYLE_ID,
  asArray,
  asObject,
  board,
  chain,
  columns,
  dropOf,
  dropRecipeItem,
  free,
  grid,
  groups,
  registerWorldWidgets,
  slottedMarkup,
  spiral,
  stack,
  tree,
  wall
} from '../../world/index.js';
import { coreScene, signals } from '../helpers/core-scene.js';

const WORLD_TYPES = [
  SLOTTED_TYPE,
  SECTION_TYPE,
  TABLE_TYPE,
  DIAGRAM_TYPE,
  WORLD_RECIPE_TYPE,
  SCENE_3D_TYPE,
  INTEGRATION_TYPE
];
const XSS = '<img src=x onerror="alert(1)">';
const camel = (name) => name.replace(/-(\w)/g, (_, c) => c.toUpperCase());

test('World barrel - importing registers nothing; registerWorldWidgets defines all 7 idempotently', () => {
  const named = blit.use();
  for (const name of WORLD_TYPES) {
    assert.equal(type(name), null, `"${name}" was defined at import time`);
    assert.equal(named.includes(camel(name)), false, `"${camel(name)}" was named at import time`);
  }
  assert.equal(document.getElementById(WORLD_STYLE_ID), null);

  assert.deepEqual(registerWorldWidgets(), WORLD_TYPES);
  for (const name of WORLD_TYPES) {
    assert.equal(type(name).el.getAttribute('data-type'), name);
    assert.ok(blit.use().includes(camel(name)), `"${name}" has no widget trait`);
  }
  assert.deepEqual(registerWorldWidgets(), WORLD_TYPES, 'second call must be idempotent');
  assert.equal(document.querySelectorAll(`#${WORLD_STYLE_ID}`).length, 1);
});

test('WORLD_DEFAULT_CSS - passes checkStyleDiscipline whole', () => {
  const { violations, stats } = checkStyleDiscipline(WORLD_DEFAULT_CSS);
  assert.deepEqual(violations.map((v) => v.message), []);
  assert.ok(stats.rules >= 20, `only ${stats.rules} rules parsed`);
  assert.ok(stats.classes >= 20, `only ${stats.classes} classes checked`);
});

test('asArray and asObject - coerce live values, JSON strings, and invalid inputs cleanly', () => {
  assert.deepEqual(asArray([1, 2]), [1, 2]);
  assert.deepEqual(asArray(' ["a", "b"] '), ['a', 'b']);
  assert.deepEqual(asArray('{"not":"array"}'), []);
  assert.deepEqual(asArray('[broken'), []);
  assert.deepEqual(asArray(null), []);

  assert.deepEqual(asObject({ a: 1 }), { a: 1 });
  assert.deepEqual(asObject(' {"k": 42} '), { k: 42 });
  assert.deepEqual(asObject('[1,2]'), {});
  assert.deepEqual(asObject('{broken'), {});
  assert.deepEqual(asObject(undefined), {});
});

test('cc-slotted - renders multi-region fields safely, caches shape, and supports slottedMarkup', (t) => {
  registerWorldWidgets();
  const { app } = coreScene(t);
  const slots = [
    { name: 'header', fields: [{ key: 'title', value: XSS }] },
    { name: 'body', fields: [{ key: 'rpm', value: 3600 }, { key: 'ok', value: true }, { key: 'off', value: false }] }
  ];
  const card = app.blit(widgetSpec(SLOTTED_TYPE, { id: 'slot-1', slots: JSON.stringify(slots) }));

  const regions = card.el.querySelectorAll('.cloudcanvas-card-slot');
  assert.equal(regions.length, 2);
  assert.equal(regions[0].dataset.slotName, 'header');
  assert.equal(card.el.querySelector('img'), null, 'field value parsed as markup');
  const fields = card.el.querySelectorAll('.cloudcanvas-card-slot-field');
  assert.equal(fields[0].textContent, XSS);
  assert.equal(fields[1].textContent, '3600');
  assert.equal(fields[2].textContent, '✓');
  assert.equal(fields[3].hidden, true);

  const firstRegion = regions[0];
  setContent(card, 'slots', [
    { name: 'header', fields: [{ key: 'title', value: 'Updated' }] },
    { name: 'body', fields: [{ key: 'rpm', value: 4200 }, { key: 'ok', value: false }, { key: 'off', value: true }] }
  ]);
  assert.equal(card.el.querySelector('.cloudcanvas-card-slot'), firstRegion, 'same shape should reuse DOM');
  assert.equal(fields[0].textContent, 'Updated');

  const child = card.blit(widgetSpec(SECTION_TYPE, { title: 'Nested' }));
  assert.equal(child.el.parentElement, card.el.querySelector('[data-scope]'));

  const html = slottedMarkup({ slots: [{ name: 'meta', fields: [{ key: 'tag', value: 'v1' }] }] });
  assert.match(html, /data-slot-name="meta"/);
  assert.match(html, />v1</);
});

test('section and table widgets - nest children, normalize rows, and compute sum/avg/count/array totals', (t) => {
  registerWorldWidgets();
  const { app } = coreScene(t);
  const sec = app.blit(widgetSpec(SECTION_TYPE, { id: 'sec-1', title: 'Overview', subtitle: 'Q4' }));
  assert.equal(sec.el.querySelector('.cloudcanvas-section-title').textContent, 'Overview');
  assert.equal(sec.el.querySelector('.cloudcanvas-section-subtitle').textContent, 'Q4');

  const tbl = sec.blit(widgetSpec(TABLE_TYPE, {
    id: 'tbl-1',
    caption: 'BoM',
    set: 'parts',
    columns: JSON.stringify(['Item', 'Cost']),
    rows: JSON.stringify([{ Item: XSS, Cost: '$120' }, ['Impeller', '$80']]),
    totals: 'sum'
  }));
  assert.equal(tbl.el.parentElement, sec.el.querySelector('[data-scope]'));
  assert.equal(tbl.el.dataset.tableSet, 'parts');
  assert.equal(tbl.el.querySelector('td img'), null);

  const footTexts = () => Array.from(tbl.el.querySelectorAll('tfoot td'), (td) => td.textContent);
  assert.deepEqual(footTexts(), ['Total', '200']);

  const firstBodyRow = tbl.el.querySelector('tbody tr');
  setContent(tbl, 'caption', 'Updated BoM');
  assert.equal(tbl.el.querySelector('tbody tr'), firstBodyRow, 'caption-only update preserves cached rows');

  setContent(tbl, 'totals', 'avg');
  assert.deepEqual(footTexts(), ['Average', '100']);
  setContent(tbl, 'totals', 'count');
  assert.deepEqual(footTexts(), ['Count (2)', '']);
  setContent(tbl, 'totals', JSON.stringify(['Custom', '999']));
  assert.deepEqual(footTexts(), ['Custom', '999']);
});

test('diagram widget - renders all 20 standard kinds, projects live `of` blits, and emits diagram:pick', (t) => {
  registerWorldWidgets();
  registerDisplayTypes();
  blit.use({ connect });
  assert.deepEqual(DIAGRAM_KINDS, KINDS.map((k) => k.name));
  assert.equal(DIAGRAM_KINDS.length, 20);

  const { app } = coreScene(t);
  app.blit({ id: 'n1', type: 'card', card: { title: 'Intake', body: 'Stage 1' }, connect: { connections: ['n2'] } });
  app.blit({ id: 'n2', type: 'card', card: { title: 'Filter' } });

  const liveDiag = app.blit(widgetSpec(DIAGRAM_TYPE, {
    id: 'diag-live', kind: 'workflow', title: 'Pipeline', set: 'nodes', of: JSON.stringify(['n1', 'n2'])
  }));
  assert.equal(liveDiag.el.dataset.diagramSet, 'nodes');
  const svgMarkup = liveDiag.el.querySelector('svg').outerHTML;
  assert.match(svgMarkup, /Intake/);
  assert.match(svgMarkup, /Filter/);

  const picks = signals(liveDiag, DIAGRAM_PICK_EVENT);
  const refNode = liveDiag.el.querySelector('[data-ref]');
  assert.ok(refNode, 'diagram rendered [data-ref] node');
  refNode.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  assert.equal(picks.length, 1);
  assert.equal(picks[0].payload.ref, refNode.getAttribute('data-ref'));

  for (const kind of KINDS) {
    const d = app.blit(widgetSpec(DIAGRAM_TYPE, {
      id: `d-${kind.name}`,
      kind: kind.name,
      title: kind.sample.title,
      items: JSON.stringify(kind.sample.items),
      links: JSON.stringify(kind.sample.links ?? []),
      options: JSON.stringify(kind.sample.options ?? {})
    }));
    assert.ok(d.el.querySelector('svg'), `missing svg for ${kind.name}`);
  }
});

test('world formats - re-exports all 10 spatial formats from cloudcanvas-lib/world', () => {
  const fns = { stack, wall, columns, board, groups, grid, chain, tree, spiral, free };
  assert.deepEqual(Object.keys(FORMATS), Object.keys(fns));
  const sample = [{ id: '1', w: 200, h: 60, fields: { stage: 'todo', level: 'a', axis: 'x' } }];
  for (const [name, fn] of Object.entries(fns)) {
    const out = fn(sample);
    assert.equal(out.moves.length, name === 'free' ? 0 : 1, name);
  }
  const b = board(sample, { by: 'stage', columns: ['todo', 'done'] });
  assert.deepEqual(dropOf(b.marks, FORMATS.board.fields({ by: 'stage' }), { x: 350, y: 80 }), { stage: 'done' });
});

test('world-recipe - lays out records, renders chips and legend, and translates drops into recipe:drop', (t) => {
  registerWorldWidgets();
  const { app } = coreScene(t);
  const records = [
    { id: 'r1', title: 'Auth API', body: 'JWT service', stage: 'todo', owner: 'Ada', tone: 'blue' },
    { id: 'r2', title: 'Billing', stage: 'doing', owner: 'Lin' }
  ];
  const recipe = app.blit(widgetSpec(WORLD_RECIPE_TYPE, {
    id: 'rec-1',
    title: 'Sprint Board',
    set: 'tasks',
    look: 'blue',
    format: 'board',
    options: JSON.stringify({ by: 'stage', columns: ['todo', 'doing', 'done'] }),
    records: JSON.stringify(records)
  }));

  assert.equal(recipe.el.dataset.recipeSet, 'tasks');
  assert.equal(recipe.el.dataset.ccTone, 'blue');
  assert.equal(recipe.el.querySelectorAll('.cloudcanvas-world-recipe-mark').length, 3);
  assert.equal(recipe.el.querySelectorAll('.cloudcanvas-world-recipe-card').length, 2);
  assert.match(recipe.el.querySelector('.cloudcanvas-world-recipe-legend').textContent, /a column for each value/);

  const drops = signals(recipe, RECIPE_DROP_EVENT);
  const detail = dropRecipeItem(recipe, 'r1', { x: 660, y: 100 });
  assert.deepEqual(detail.patch, { stage: 'done' });
  assert.equal(drops.length, 1);
  assert.equal(contentOf(recipe).records.find((r) => r.id === 'r1').stage, 'done');

  const card = recipe.el.querySelector('[data-recipe-item="r2"]');
  card.dispatchEvent(new window.PointerEvent('pointerdown', { button: 0, clientX: 320, clientY: 80, pointerId: 1, bubbles: true }));
  card.dispatchEvent(new window.PointerEvent('pointermove', { clientX: 660, clientY: 80, pointerId: 1, bubbles: true }));
  card.dispatchEvent(new window.PointerEvent('pointerup', { clientX: 660, clientY: 80, pointerId: 1, bubbles: true }));
  assert.equal(drops.length, 2);
});

test('scene3d - renders all 7 scene kinds with SVG software fallback, assembly explode, and orbit', (t) => {
  registerWorldWidgets();
  const { app } = coreScene(t);
  for (const kind of SCENE_3D_KINDS) {
    const s = app.blit(widgetSpec(SCENE_3D_TYPE, {
      id: `s-${kind}`, title: `Scene ${kind}`, kind, shader: 'void main(){fragColor=vec4(1.0);}'
    }));
    const root = s.el.querySelector(`.${SCENE_3D_CLS.ROOT}`);
    assert.equal(root.dataset.sceneKind, kind);
    assert.ok(s.el.querySelectorAll('polygon, circle').length > 0, `no geometry for ${kind}`);
  }

  const cad = app.find('s-assembly');
  assert.equal(cad.el.querySelectorAll(`.${SCENE_3D_CLS.PART}`).length, 4);
  const slider = cad.el.querySelector(`.${SCENE_3D_CLS.SLIDER}`);
  slider.value = '65';
  slider.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.equal(contentOf(cad).explode, 0.65);

  const stage = cad.el.querySelector(`.${SCENE_3D_CLS.STAGE}`);
  stage.dispatchEvent(new window.PointerEvent('pointerdown', { pointerId: 2, clientX: 100, clientY: 100, bubbles: true }));
  stage.dispatchEvent(new window.PointerEvent('pointermove', { pointerId: 2, clientX: 150, clientY: 120, bubbles: true }));
  stage.dispatchEvent(new window.PointerEvent('pointerup', { pointerId: 2, clientX: 150, clientY: 120, bubbles: true }));
  assert.notEqual(contentOf(cad).yaw, 0.62);

  cad.el.querySelector(`.${SCENE_3D_CLS.BTN}`).dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  assert.equal(cad.el.querySelector(`.${SCENE_3D_CLS.SLIDER}`).value, '0');
});

test('integration widget - renders connector/webhook metadata and emits integration:invoke on Run', (t) => {
  registerWorldWidgets();
  const { app } = coreScene(t);
  const conn = app.blit(widgetSpec(INTEGRATION_TYPE, {
    id: 'int-1',
    kind: 'provider',
    target: 'github',
    action: 'issues.list',
    set: 'issues',
    params: JSON.stringify({ repo: 'cloudcanvas' }),
    status: 'Synced'
  }));

  assert.equal(conn.el.querySelector('.cloudcanvas-integration-card-badge').textContent, 'Integration');
  assert.equal(conn.el.querySelector('.cloudcanvas-integration-card-run').textContent, 'Run…');
  assert.match(conn.el.querySelector('.cloudcanvas-integration-card-meta').textContent, /issues\.list/);

  const calls = signals(conn, INTEGRATION_INVOKE_EVENT);
  conn.el.querySelector('.cloudcanvas-integration-card-run').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  assert.deepEqual(calls.map((c) => c.payload), [{
    id: 'int-1',
    kind: 'provider',
    target: 'github',
    action: 'issues.list',
    set: 'issues',
    params: { repo: 'cloudcanvas' }
  }]);

  setContents(conn, { kind: 'endpoint', status: '' });
  assert.equal(conn.el.querySelector('.cloudcanvas-integration-card-badge').textContent, 'Webhook');
  assert.equal(conn.el.querySelector('.cloudcanvas-integration-card-run').textContent, 'Send…');
});
