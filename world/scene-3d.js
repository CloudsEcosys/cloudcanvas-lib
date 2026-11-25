/**
 * CloudCanvas - NeoTec, LLC, Richard Christopher
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Project-agnostic `scene3d` widget: interactive 3D scenes on a board blit.
 * Supports parametric surfaces (`torus`, `sphere`, `wave`, `helix`), point
 * streams (`ouroboros`), interactive CAD part assemblies (`assembly` with
 * live `explode` slider), and custom fragment shaders (`shader` with WebGL2
 * upgrade when available and deterministic software 3D fallback under
 * `--disable-gpu` or static export).
 */

import { blit } from 'cloudcanvas';
import { setContent, widget } from '../plugins/widget.js';
import { asObject } from './json.js';
import {
  SCENE_3D_KINDS,
  geometryOf,
  num,
  paintSvg,
  tryPaintShaderGl
} from './scene-3d-geometry.js';
import { injectWorldStyles } from './styles.js';

export const SCENE_3D_TYPE = 'scene3d';
export { SCENE_3D_KINDS };

export const SCENE_3D_CLS = /* @__PURE__ */ Object.freeze({
  HOST: 'cloudcanvas-scene3d-host',
  ROOT: 'cloudcanvas-scene3d',
  HEAD: 'cloudcanvas-scene3d-head',
  TITLE: 'cloudcanvas-scene3d-title',
  BADGE: 'cloudcanvas-scene3d-badge',
  STAGE: 'cloudcanvas-scene3d-stage',
  SVG: 'cloudcanvas-scene3d-svg',
  GL: 'cloudcanvas-scene3d-gl',
  CONTROLS: 'cloudcanvas-scene3d-controls',
  SLIDER: 'cloudcanvas-scene3d-slider',
  BTN: 'cloudcanvas-scene3d-btn',
  PARTS: 'cloudcanvas-scene3d-parts',
  PART: 'cloudcanvas-scene3d-part'
});

function bindStageOrbit(stage, state, redraw, b) {
  let active = null;
  stage.addEventListener('pointerdown', (ev) => {
    ev.stopPropagation();
    active = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
    stage.setPointerCapture?.(ev.pointerId);
  });
  stage.addEventListener('pointermove', (ev) => {
    if (!active || ev.pointerId !== active.id) return;
    state.yaw += (ev.clientX - active.x) * 0.014;
    state.pitch = Math.max(-1.35, Math.min(1.35, state.pitch + (ev.clientY - active.y) * 0.014));
    active = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
    redraw();
  });
  const finish = (ev) => {
    if (!active || ev.pointerId !== active.id) return;
    active = null;
    if (b) {
      setContent(b, 'yaw', Number(state.yaw.toFixed(3)));
      setContent(b, 'pitch', Number(state.pitch.toFixed(3)));
    }
  };
  stage.addEventListener('pointerup', finish);
  stage.addEventListener('pointercancel', finish);
}

function buildControls(root, kind, state, redraw, b) {
  const bar = document.createElement('div');
  bar.className = SCENE_3D_CLS.CONTROLS;
  bar.setAttribute('data-cc-control', '');
  if (kind === 'assembly') {
    const label = document.createElement('span');
    label.textContent = 'Explode';
    const slider = document.createElement('input');
    Object.assign(slider, { type: 'range', min: '0', max: '100', value: String(Math.round(state.explode * 100)) });
    slider.className = SCENE_3D_CLS.SLIDER;
    slider.setAttribute('aria-label', 'Explode assembly');
    slider.addEventListener('input', () => {
      state.explode = Number(slider.value) / 100;
      redraw();
      if (b) setContent(b, 'explode', Number(state.explode.toFixed(2)));
    });
    bar.append(label, slider);
  }
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.className = SCENE_3D_CLS.BTN;
  reset.textContent = 'Reset 3D';
  reset.addEventListener('click', () => {
    Object.assign(state, { yaw: 0.62, pitch: 0.42, explode: 0 });
    const slider = bar.querySelector('input[type="range"]');
    if (slider) slider.value = '0';
    redraw();
  });
  bar.append(reset);
  root.append(bar);
}

function buildSceneHead(titleText, kind) {
  const head = document.createElement('div');
  head.className = SCENE_3D_CLS.HEAD;
  const title = document.createElement('p');
  title.className = SCENE_3D_CLS.TITLE;
  title.textContent = titleText;
  const badge = document.createElement('span');
  badge.className = SCENE_3D_CLS.BADGE;
  badge.textContent = `3D · ${kind}`;
  head.append(title, badge);
  return head;
}

function buildSceneStage(kind, shaderText) {
  const stage = document.createElement('div');
  stage.className = SCENE_3D_CLS.STAGE;
  const svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svgEl.setAttribute('viewBox', '0 0 320 200');
  svgEl.setAttribute('class', SCENE_3D_CLS.SVG);
  stage.append(svgEl);
  let glCanvas = null;
  if (kind === 'shader' && shaderText) {
    glCanvas = document.createElement('canvas');
    glCanvas.className = SCENE_3D_CLS.GL;
    glCanvas.width = 320;
    glCanvas.height = 200;
    glCanvas.hidden = true;
    stage.append(glCanvas);
  }
  return { stage, svgEl, glCanvas };
}

function appendPartChips(root, parts) {
  if (!parts.length) return;
  const list = document.createElement('div');
  list.className = SCENE_3D_CLS.PARTS;
  for (const part of parts) {
    const chip = document.createElement('span');
    chip.className = SCENE_3D_CLS.PART;
    chip.textContent = String(part.name ?? 'Part');
    list.append(chip);
  }
  root.append(list);
}

function renderScene3d(values, b) {
  const rawKind = String(values.kind || values.scene || 'torus').toLowerCase();
  const kind = SCENE_3D_KINDS.includes(rawKind) ? rawKind : 'torus';
  const params = asObject(values.params);
  const state = {
    yaw: num(values.yaw, 0.62),
    pitch: num(values.pitch, 0.42),
    explode: Math.max(0, Math.min(1.5, num(values.explode, 0)))
  };
  const root = document.createElement('div');
  root.className = SCENE_3D_CLS.ROOT;
  root.dataset.sceneKind = kind;
  const { stage, svgEl, glCanvas } = buildSceneStage(kind, values.shader);
  const redraw = () => {
    const geom = geometryOf(kind, params, values.parts, state.explode, values.shader);
    paintSvg(svgEl, geom, state);
    if (glCanvas) glCanvas.hidden = !tryPaintShaderGl(glCanvas, String(values.shader), state);
    return geom;
  };
  const initial = redraw();
  bindStageOrbit(stage, state, redraw, b);
  root.append(buildSceneHead(String(values.title || `3D ${kind}`), kind), stage);
  appendPartChips(root, initial.parts);
  buildControls(root, kind, state, redraw, b);
  return root;
}

const SCENE_3D_SPEC = /* @__PURE__ */ Object.freeze({
  name: SCENE_3D_TYPE,
  html: `<div class="${SCENE_3D_CLS.HOST}"></div>`,
  keys: /* @__PURE__ */ Object.freeze([
    'title', 'kind', 'scene', 'params', 'parts', 'shader', 'explode', 'yaw', 'pitch', 'set'
  ]),
  bind: (el) => ({ host: el.querySelector(`.${SCENE_3D_CLS.HOST}`) ?? el, b: blit(el) }),
  render({ host, b }, contents) {
    const setName = String(contents.get('set') ?? '');
    if (setName) b.el.dataset.sceneSet = setName;
    else delete b.el.dataset.sceneSet;
    host.replaceChildren(renderScene3d(Object.fromEntries(contents), b));
  }
});

/** Register the `scene3d` widget once. @returns {object} its potential blit */
export function registerScene3d() {
  injectWorldStyles();
  return widget(SCENE_3D_SPEC);
}
