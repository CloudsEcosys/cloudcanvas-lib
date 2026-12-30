// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadChromium, startStaticServer } from './harness.js';

const chromium = await loadChromium();
async function setup(t) {
  const server = await startStaticServer();
  t.after(() => server.close());
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1100, height: 800 }, hasTouch: true, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(server.url + '/tests/browser/fixtures/ui-graph.html');
  await page.waitForFunction(() => window.ready);
  await page.evaluate(() => {
    graph.destroy();
    window.graph = ui.createGraph(document.querySelector('#graph-host'), {
      onArrange: points => log.push(['place', points]), onDropOn: () => log.push(['parent']),
      onMenu: id => log.push(['menu', id]), onConnect: (a, b) => log.push(['connect', a, b])
    });
    window.show = layout => graph.update({ layout, viewport: { x: 0, y: 0, scale: 1 },
      nodes: MAPS.wide.nodes.slice(0, 3), edges: MAPS.wide.edges,
      placements: { plan: { x: 70, y: 100 }, build: { x: 380, y: 100 }, test: { x: 670, y: 100 } } });
    show('network');
  });
  return { page, errors };
}

test('live topic Open, double-click and Enter agree; the six controls do not cover the subject', { skip: !chromium, timeout: 25000 }, async t => {
  const { page, errors } = await setup(t);
  await page.evaluate(() => {
    graph.destroy();
    const actions = ['Open', '+ Parent', '+ Link', '+ Child', 'Info'].map(label => ({ label, id: label }));
    window.graph = ui.createGraph(document.querySelector('#graph-host'), {
      organicEditing: true, onOpen: id => log.push(['open', id]), onMenu: id => log.push(['menu', id]),
      onAction: (id, verb) => log.push([verb.toLowerCase(), id]), onActivate: id => log.push(['select', id])
    });
    graph.update({ ...MAPS.big, layout: 'organic', selectedId: 'p3', subjectId: 'p3', actions });
  });
  const subject = page.locator('[role=treeitem][data-ui-id=p3]');
  const title = subject.locator('.cloudcanvas-ui-graph-node-label');
  await title.click();
  assert.deepEqual(await page.evaluate(() => log), [['select', 'p3']]);
  await title.dblclick();
  await subject.press('Enter');
  const port = page.locator('.cloudcanvas-ui-graph-viewport');
  const tray = page.locator('.cloudcanvas-ui-graph-actions');
  for (const width of [1666, 390, 320]) {
    await page.setViewportSize({ width, height: width > 390 ? 1095 : 844 });
    for (let frame = 0; frame < 3; frame++) await page.evaluate(() => new Promise(requestAnimationFrame));
    const topic = await subject.boundingBox(), view = await port.boundingBox(), bar = await tray.boundingBox();
    const camera = await page.locator('.cloudcanvas-ui-graph-camera').boundingBox();
    const separate = (a, b) => a.y + a.height <= b.y || b.y + b.height <= a.y || a.x + a.width <= b.x || b.x + b.width <= a.x;
    assert.ok(separate(bar, topic) && separate(bar, camera) && separate(topic, camera));
    assert.ok(Math.abs(topic.x + topic.width / 2 - view.x - view.width / 2) <= 1);
    assert.ok(await port.locator('.cloudcanvas-ui-graph-node-label').evaluateAll(labels =>
      labels.every(label => parseFloat(getComputedStyle(label).fontSize) >= 14)));
    assert.equal(await tray.locator('button:not([hidden])').count(), 6);
    assert.ok(await tray.evaluate(el => el.scrollWidth <= el.clientWidth));
    assert.equal(await page.locator('.cloudcanvas-ui-graph-scale').textContent(), '100%');
  }
  await tray.getByText('Open', { exact: true }).tap();
  assert.deepEqual(await page.evaluate(() => log.filter(([name]) => name === 'open')), Array(3).fill(['open', 'p3']));
  assert.deepEqual(errors, []);
});

test('editor: one drag per group, lasso, independent undo and touch actions', { skip: !chromium, timeout: 30000 }, async t => {
  const { page, errors } = await setup(t);
  const node = id => page.locator('[role="treeitem"][data-ui-id="' + id + '"]');
  const pos = id => node(id).evaluate(el => parseFloat(el.style.getPropertyValue('--graph-x')));
  const selected = page.locator('[role="treeitem"][aria-selected="true"]');
  const draw = async points => {
    await page.mouse.move(...points[0]);
    await page.mouse.down();
    for (const point of points.slice(1)) await page.mouse.move(...point, { steps: 4 });
    await page.mouse.up();
  };
  await node('plan').click();
  await node('build').click({ modifiers: ['Control'] });
  assert.equal(await selected.count(), 2);
  const { x, y } = await node('build').boundingBox();
  await page.mouse.move(x + 35, y + 20);
  await page.mouse.down();
  await page.mouse.move(x + 100, y + 35);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  assert.deepEqual([await pos('plan'), await pos('build')], [70, 380]);
  await draw([[x + 35, y + 20], [x + 325, y + 20]]);
  assert.deepEqual([await pos('plan'), await pos('build')], [360, 670]);
  assert.deepEqual(await page.evaluate(() => log.map(row => row[0])), ['place']);
  assert.equal(await page.evaluate(() => { show('radial'); return graph.command('undo'); }), false);
  await page.evaluate(() => { show('network'); graph.command('undo'); });
  assert.deepEqual([await pos('plan'), await pos('build')], [70, 380]);
  await page.evaluate(() => graph.command('lasso'));
  await draw([[x - 40, y - 28], [x + 250, y - 28], [x + 250, y + 110], [x - 40, y + 110], [x - 40, y - 28]]);
  assert.equal(await selected.getAttribute('data-ui-id'), 'build');
  await page.evaluate(() => graph.command('box'));
  await draw([[x - 350, y - 45], [x + 252, y + 120]]);
  assert.equal(await selected.count(), 2);
  await page.evaluate(() => graph.command('connect', 'plan'));
  await node('test').tap();
  assert.deepEqual(await page.evaluate(() => log.at(-1)), ['connect', 'plan', 'test']);
  await holdOnPhone(page, node('plan'));
  assert.deepEqual(errors, []);
});

async function holdOnPhone(page, plan) {
  await page.setViewportSize({ width: 390, height: 844 });
  const cdp = await page.context().newCDPSession(page);
  const phone = await plan.boundingBox();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: phone.x + 24, y: phone.y + 18 }] });
  await page.waitForFunction(() => log.some(row => row[0] === 'menu'), null, { timeout: 3000 });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  assert.deepEqual(await page.evaluate(() => log.filter(row => row[0] === 'menu')), [['menu', 'plan']]);
}

async function branchesPage(t) {
  const { page, errors } = await setup(t);
  page.setDefaultTimeout(3500);
  await page.evaluate(() => {
    graph.destroy();
    window.graph = ui.createGraph(document.querySelector('#graph-host'), {
      organicEditing: true, onTopicDrop: (...args) => log.push(['review', ...args]),
      onArrange: changes => log.push(['place', changes]), onConnect: (...args) => log.push(['link', ...args])
    });
    const nodes = MAPS.big.nodes.filter(n => n.id === 'root' || n.id.startsWith('p1'));
    window.refresh = options => graph.update({ nodes, edges: MAPS.big.edges, layout: 'organic', selectedId: 'p1a1', ...options });
    refresh({});
  });
  const topic = id => page.locator('[role="treeitem"][data-ui-id="' + id + '"]');
  const position = id => topic(id).boundingBox();
  const drag = async (start, x, y) => {
    await page.mouse.move(start.x + 12, start.y + 15);
    await page.mouse.down();
    await page.mouse.move(x, y, { steps: 6 });
  };
  const a = await position('p1a1'), b = await position('p1a2'), c = await position('p1a3');
  return { page, errors, position, drag, a, b, c };
}

test('opt-in topic drops review without writing; gaps reorder; free placement follows the primary branch', {
  skip: !chromium, timeout: 30000
}, async t => {
  const { page, errors, position, drag, a, b, c } = await branchesPage(t);
  const intent = page.locator('.cloudcanvas-ui-graph-intent');
  await drag(a, b.x + 20, b.y + 12);
  assert.equal(await intent.textContent(), 'Review relationship');
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await drag(a, 1, 1);
  assert.equal(await intent.textContent(), 'Release to cancel');
  await page.mouse.up();
  assert.deepEqual(await page.evaluate(() => log), []);
  await drag(a, b.x + 20, b.y + 12);
  await page.mouse.up();
  assert.deepEqual(await page.evaluate(() => log), [['review', 'p1a1', 'p1a2']]);
  assert.deepEqual(await position('p1a1'), a);
  await drag(a, b.x + 26, (b.y + b.height + c.y) / 2);
  assert.equal(await intent.textContent(), 'Reorder branches');
  await page.mouse.up();
  assert.ok((await position('p1a1')).y > (await position('p1a2')).y);
  assert.deepEqual(await page.evaluate(() => Object.keys(log.at(-1)[1]).sort()), ['p1a1', 'p1a2']);
  await page.evaluate(() => graph.command('undo'));
  const child = await position('p1a1s');
  await drag(a, a.x + 82, a.y - 15);
  assert.equal(await intent.textContent(), 'Move freely');
  await page.mouse.up();
  assert.equal((await position('p1a1s')).x - child.x, 70);
  assert.deepEqual(await page.evaluate(() => Object.keys(log.at(-1)[1])), ['p1a1']);
  await page.evaluate(() => graph.command('arrange'));
  assert.deepEqual(await position('p1a1'), a);
  assert.deepEqual(errors, []);
});

test('the explicit link handle, a disabled destination and a stale gesture stay distinct', {
  skip: !chromium, timeout: 30000
}, async t => {
  const { page, errors, position, drag, a, b } = await branchesPage(t);
  const handle = await page.locator('[data-ui-id=p1a1] .cloudcanvas-ui-graph-handle').boundingBox();
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + 12, b.y + 16, { steps: 6 });
  await page.mouse.up();
  await drag(a, b.x + 10, b.y + 12);
  await page.evaluate(() => refresh({ capabilities: { connect: false } }));
  await page.mouse.up();
  await drag(a, b.x + 12, b.y + 12);
  assert.equal(await page.locator('.cloudcanvas-ui-graph-intent').textContent(), 'Cannot connect here');
  await page.mouse.up();
  assert.deepEqual(await position('p1a1'), a);
  assert.deepEqual(await page.evaluate(() => log), [['link', 'p1a1', 'p1a2']]);
  assert.deepEqual(errors, []);
});
