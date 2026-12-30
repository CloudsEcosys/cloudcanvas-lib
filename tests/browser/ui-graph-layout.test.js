// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadChromium, startStaticServer } from './harness.js';

const chromium = await loadChromium();
test('large layouts keep End reachable, selection fit operable and the DOM bounded', { skip: !chromium, timeout: 45000 }, async t => {
  const server = await startStaticServer();
  t.after(() => server.close());
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(server.url + '/tests/browser/fixtures/ui-graph.html');
  await page.waitForFunction(() => window.ready);
  for (const layout of ['organic', 'tree', 'radial', 'network']) {
    const count = await page.evaluate(mode => {
      const nodes = Array.from({ length: 10000 }, (_, i) => ({ id: String(i), label: 'Topic ' + i }));
      const edges = nodes.slice(1).map(({ id }, i) => ({ from: '0', to: id, kind: 'parent' }));
      window.graph.update({ layout: mode, nodes, edges, selectedId: '0', focusId: '0' });
      return document.querySelectorAll('[role="treeitem"]').length;
    }, layout);
    assert.ok(count > 0 && count < 500, layout + ' draws ' + count + ' faces');
    const tree = page.locator('[role="treeitem"][tabindex="0"]');
    await tree.press('Home');
    if (layout === 'organic') assert.equal(await page.locator('[data-ui-id="1"]').count(), 0);
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.evaluate(() => document.activeElement.dataset.uiId), '1');
    await page.locator('.cloudcanvas-ui-graph-viewport').hover({ position: { x: 340, y: 120 } });
    const before = await page.evaluate(() => document.activeElement.getBoundingClientRect().left);
    for (let i = 0; i < 3; i++) await page.mouse.wheel(144, 0);
    await page.waitForFunction(x => document.querySelector('[data-ui-id="1"]').getBoundingClientRect().left < x - 250, before);
    assert.equal(await page.evaluate(() => document.activeElement.dataset.uiId), '1');
    await page.keyboard.press('End');
    assert.equal(await page.evaluate(() => document.activeElement.dataset.uiId), '9999');
    const visible = await page.evaluate(() => {
      if (!window.graph.command('fitSelection')) return false;
      const box = document.querySelector('[data-ui-id="9999"]').getBoundingClientRect();
      const view = document.querySelector('.cloudcanvas-ui-graph-viewport').getBoundingClientRect();
      return box.left > view.left && box.right < view.right && box.top > view.top && box.bottom < view.bottom;
    });
    assert.ok(visible, layout + ' locates the last node');
    await page.evaluate(() => window.graph.fit());
    if (layout === 'organic') assert.equal(await page.locator('.cloudcanvas-ui-graph-scale').textContent(), '<1%');
  }
  assert.deepEqual(errors, []);
});

async function mountEditor(page) {
  await page.evaluate(() => {
    window.graph.destroy();
    document.documentElement.style.fontSize = '125%';
    window.graph = ui.createGraph(document.querySelector('#graph-host'), {
      organicEditing: true, onToggle: id => log.push(['fold', id]), onAction: (id, verb) => log.push([verb, id])
    });
    const model = {
      layout: 'organic', selectedId: 'a',
      nodes: [{ id: 'root' }, { id: 'a', label: 'Walkthrough', status: 'Active', activityCount: 4, childCount: 1, time: '14:00' },
        { id: 'b' }, { id: 'c' }, { id: 'd' }, { id: 'child' }, { id: 'narrow', label: 'iiiiiiiiiii' }, { id: 'wide', label: 'WWWWWWWWWWW' }],
      edges: ['a', 'b', 'c', 'd'].map(to => ({ from: 'root', to, kind: 'parent' }))
        .concat({ from: 'a', to: 'child', kind: 'parent' }, ['narrow', 'wide'].map(to => ({ from: 'child', to, kind: 'parent' })),
          { from: 'd', to: 'wide', kind: 'depends-on', label: 'depends on' })
    };
    window.treeModel = model;
    window.graph.update(model);
  });
}

test('organic editor measures the actual type, keeps the branch in place and separates disclosures', { skip: !chromium, timeout: 25000 }, async t => {
  const server = await startStaticServer();
  t.after(() => server.close());
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(server.url + '/tests/browser/fixtures/ui-graph.html');
  await page.waitForFunction(() => window.ready);
  await mountEditor(page);
  const topic = id => page.locator('[role=treeitem][data-ui-id="' + id + '"]');
  const selected = topic('a');
  const a = await selected.boundingBox();
  assert.ok((await topic('narrow').boundingBox()).width < (await topic('wide').boundingBox()).width);
  assert.match(await selected.getAttribute('aria-label'), /4 activities; Active; 14:00; 1 child/);
  await selected.locator('[data-graph-activities]').click();
  await selected.press('Shift+Space');
  await selected.locator('.cloudcanvas-ui-graph-toggle').click();
  assert.deepEqual(await page.evaluate(() => log.filter(([v]) => ['fold', 'activities'].includes(v))),
    [['activities', 'a'], ['activities', 'a'], ['fold', 'a']]);
  const clear = await page.locator('[data-kind=depends-on]').evaluate(path => {
    const boxes = Array.from(document.querySelectorAll('[role=treeitem]'), n => n.getBoundingClientRect());
    const matrix = path.getScreenCTM();
    for (let i = 1; i < path.getTotalLength() - 1; i += 2) {
      const p = path.getPointAtLength(i).matrixTransform(matrix);
      if (boxes.some(r => r.left < p.x && p.x < r.right && r.top < p.y && p.y < r.bottom)) return false;
    }
    return true;
  });
  assert.ok(clear, 'a secondary link crosses the map without crossing a topic');
  await page.evaluate(() => {
    for (let i = 0; i < 8; i++) {
      treeModel.nodes.push({ id: 'extra-' + i });
      treeModel.edges.push({ from: 'b', to: 'extra-' + i, kind: 'parent' });
    }
    window.graph.update(treeModel);
  });
  assert.deepEqual(await selected.boundingBox(), a);
  assert.deepEqual(errors, []);
});

test('a busy subject has real ancestors and neighbors, not a second neutral hub', { skip: !chromium, timeout: 25000 }, async t => {
  const server = await startStaticServer();
  t.after(() => server.close());
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1666, height: 1095 }, reducedMotion: 'reduce' });
  await page.goto(server.url + '/tests/browser/fixtures/ui-graph.html');
  await page.waitForFunction(() => window.ready);
  await page.evaluate(() => {
    const host = document.querySelector('#graph-host');
    host.style.setProperty('--cc-ui-graph-height', '860px');
    graph.destroy();
    window.graph = ui.createGraph(host, { organicEditing: true });
    const parent = (from, to) => ({ kind: 'parent', from, to });
    const children = ['Archive work', 'Design audit', 'Design review', 'Draw icons', 'Team meeting', 'Define colors', 'Usability test', 'Sketch'];
    const topics = ['Project', 'Phase', 'Sprint', ...children, 'Feedback', 'Reference', 'Proposal', 'Delivery'];
    const nodes = topics.map(id => ({ id, time: children.includes(id) ? 'Friday' : null }));
    const edges = [parent('Project', 'Phase'), parent('Phase', 'Sprint'), ...children.map(id => parent('Sprint', id)),
      parent('Design review', 'Delivery'), parent('Proposal', 'Sprint'),
      { from: 'Sprint', to: 'Feedback', kind: 'depends-on' }, { from: 'Reference', to: 'Sprint', kind: 'related' }];
    graph.update({ layout: 'organic', subjectId: 'Sprint', selectedId: 'Sprint', nodes, edges });
  });
  const topic = id => page.locator('[role=treeitem][data-ui-id="' + id + '"]');
  assert.equal(await page.locator('.cloudcanvas-ui-graph-center').count(), 0);
  assert.equal(await topic('Sprint').getAttribute('data-depth'), '0');
  assert.equal(await topic('Sprint').getAttribute('aria-level'), '3');
  assert.match(await topic('Sprint').getAttribute('aria-label'), /8 children/);
  assert.equal(await page.locator('path[data-kind]').count(), 14);
  const hub = await topic('Sprint').boundingBox();
  assert.ok((await topic('Phase').boundingBox()).x < hub.x);
  assert.ok((await topic('Design review').boundingBox()).x > hub.x + hub.width);
  const crossings = await page.evaluate(() => {
    // The rounded cap is inside its bounding rectangle: check titles and cues themselves.
    const boxes = Array.from(document.querySelectorAll('.cloudcanvas-ui-graph-node-label, .cloudcanvas-ui-graph-node-meta'),
      node => node.getBoundingClientRect());
    const hits = [];
    for (const path of document.querySelectorAll('path[data-kind]')) {
      const matrix = path.getScreenCTM(), end = path.getTotalLength();
      for (let d = 0; d < end; d += 3) {
        const p = path.getPointAtLength(d).matrixTransform(matrix);
        if (boxes.some(r => r.left < p.x && p.x < r.right && r.top < p.y && p.y < r.bottom)) {
          hits.push(path.dataset.edgeId); break;
        }
      }
    }
    return hits;
  });
  assert.deepEqual(crossings, []);
  await topic('Design review').click();
  assert.deepEqual(await topic('Sprint').boundingBox(), hub);
  await checkPeerBalance(page, topic);
});

async function checkPeerBalance(page, topic) {
  await page.evaluate(() => {
    const peers = ['Reference', 'Feedback', 'Proposal'];
    const nodes = ['Sprint', ...peers].map(id => ({ id }));
    const edges = peers.map(from => ({ from, to: 'Sprint', kind: 'related' }));
    graph.update({ layout: 'organic', subjectId: 'Sprint', selectedId: 'Sprint', nodes, edges });
  });
  const center = await topic('Sprint').boundingBox();
  const peers = await Promise.all(['Reference', 'Feedback', 'Proposal'].map(id => topic(id).boundingBox()));
  assert.ok(peers.some(peer => peer.x > center.x + center.width));
  assert.ok(peers.some(peer => peer.x + peer.width < center.x));
  assert.equal(await topic('Sprint').getAttribute('aria-level'), '1');
}
