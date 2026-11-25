/**
 * CloudCanvas - NeoTec, LLC, Richard Christopher
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Pure 3D geometry, projection, SVG software painter, and optional WebGL2
 * shader upgrade for the `scene3d` World widget.
 */

import { asArray, asObject } from './json.js';

export const SCENE_3D_KINDS = /* @__PURE__ */ Object.freeze([
  'torus', 'sphere', 'wave', 'helix', 'ouroboros', 'assembly', 'shader'
]);

export const num = (v, fallback) => (Number.isFinite(Number(v)) ? Number(v) : fallback);

export function project(pt, yaw, pitch, scale = 58) {
  const [x, y, z] = pt;
  const [cy, sy] = [Math.cos(yaw), Math.sin(yaw)];
  const [cp, sp] = [Math.cos(pitch), Math.sin(pitch)];
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  const y2 = y * cp - z1 * sp;
  const z2 = y * sp + z1 * cp;
  const persp = 4.2 / Math.max(1.2, 4.2 + z2 * 0.55);
  return { sx: 160 + x1 * scale * persp, sy: 100 - y2 * scale * persp, z: z2 };
}

function torusPoint(u, v, R, r) {
  const cu = Math.cos(u);
  const cv = Math.cos(v);
  return [(R + r * cv) * cu, r * Math.sin(v), (R + r * cv) * Math.sin(u)];
}

function torusGeometry(params) {
  const R = num(params.R, 1.05);
  const r = num(params.r, 0.42);
  const [uN, vN] = [18, 10];
  const faces = [];
  for (let k = 0; k < uN * vN; k += 1) {
    const [i, j] = [Math.floor(k / vN), k % vN];
    const [u0, u1] = [(i / uN) * Math.PI * 2, ((i + 1) / uN) * Math.PI * 2];
    const [v0, v1] = [(j / vN) * Math.PI * 2, ((j + 1) / vN) * Math.PI * 2];
    const hue = Math.round(210 + 45 * Math.sin(u0));
    faces.push({
      pts: [torusPoint(u0, v0, R, r), torusPoint(u1, v0, R, r), torusPoint(u1, v1, R, r), torusPoint(u0, v1, R, r)],
      fill: `hsla(${hue}, 78%, ${48 + Math.round(14 * Math.cos(v0))}%, 0.82)`,
      stroke: 'rgba(199,210,254,0.35)'
    });
  }
  return { faces, dots: [] };
}

function spherePoint(lat, lon, rad) {
  return [rad * Math.sin(lat) * Math.cos(lon), rad * Math.cos(lat), rad * Math.sin(lat) * Math.sin(lon)];
}

function sphereGeometry(params) {
  const rad = num(params.radius, 1.25);
  const [latN, lonN] = [10, 16];
  const faces = [];
  for (let k = 0; k < latN * lonN; k += 1) {
    const [i, j] = [Math.floor(k / lonN), k % lonN];
    const [a0, a1] = [(i / latN) * Math.PI, ((i + 1) / latN) * Math.PI];
    const [b0, b1] = [(j / lonN) * Math.PI * 2, ((j + 1) / lonN) * Math.PI * 2];
    faces.push({
      pts: [spherePoint(a0, b0, rad), spherePoint(a1, b0, rad), spherePoint(a1, b1, rad), spherePoint(a0, b1, rad)],
      fill: `hsla(${195 + Math.round(40 * (i / latN))}, 75%, ${42 + Math.round(20 * Math.cos(a0))}%, 0.8)`,
      stroke: 'rgba(148,163,184,0.3)'
    });
  }
  return { faces, dots: [] };
}

function wavePoint(gx, gz, freq, amp) {
  const dist = Math.hypot(gx, gz);
  return [gx, Math.sin(dist * freq) * amp * Math.cos(gx * 0.8), gz];
}

function waveGeometry(params, shaderSeed = 0) {
  const freq = num(params.freq, 2.6) + (shaderSeed % 5) * 0.25;
  const amp = num(params.amp, 0.45);
  const n = 12;
  const faces = [];
  for (let k = 0; k < n * n; k += 1) {
    const [i, j] = [Math.floor(k / n), k % n];
    const [x0, x1] = [-1.4 + (i / n) * 2.8, -1.4 + ((i + 1) / n) * 2.8];
    const [z0, z1] = [-1.4 + (j / n) * 2.8, -1.4 + ((j + 1) / n) * 2.8];
    const p0 = wavePoint(x0, z0, freq, amp);
    const hue = (175 + shaderSeed * 19 + Math.round((p0[1] + 0.5) * 90)) % 360;
    faces.push({
      pts: [p0, wavePoint(x1, z0, freq, amp), wavePoint(x1, z1, freq, amp), wavePoint(x0, z1, freq, amp)],
      fill: `hsla(${hue}, 80%, 54%, 0.78)`,
      stroke: 'rgba(226,232,240,0.24)'
    });
  }
  return { faces, dots: [] };
}

function helixGeometry(params) {
  const turns = num(params.turns, 3);
  const count = 44;
  const dots = [];
  for (let i = 0; i < count; i += 1) {
    const t = (i / (count - 1)) * Math.PI * 2 * turns;
    const y = -1.2 + (i / (count - 1)) * 2.4;
    dots.push({ pt: [Math.cos(t) * 0.85, y, Math.sin(t) * 0.85], r: 3.6, fill: '#38bdf8' });
    dots.push({ pt: [Math.cos(t + Math.PI) * 0.85, y, Math.sin(t + Math.PI) * 0.85], r: 3.6, fill: '#a78bfa' });
  }
  return { faces: [], dots };
}

function ouroborosGeometry() {
  const count = 90;
  const dots = [];
  for (let i = 0; i < count; i += 1) {
    const t = (i / count) * Math.PI * 2;
    const rad = 0.95 + 0.32 * Math.cos(3 * t);
    const pt = [rad * Math.cos(2 * t), 0.42 * Math.sin(3 * t), rad * Math.sin(2 * t)];
    dots.push({ pt, r: 2.6 + 1.8 * (0.5 + 0.5 * Math.sin(5 * t)), fill: `hsl(${(i * 4) % 360}, 85%, 64%)` });
  }
  return { faces: [], dots };
}

const DEFAULT_PARTS = /* @__PURE__ */ Object.freeze([
  /* @__PURE__ */ Object.freeze({ name: 'Base Plate', size: [1.5, 0.22, 1.1], center: [0, -0.55, 0], dir: [0, -0.9, 0], color: '#475569' }),
  /* @__PURE__ */ Object.freeze({ name: 'Core Housing', size: [1.05, 0.55, 0.85], center: [0, -0.1, 0], dir: [-0.4, 0, -0.3], color: '#3b82f6' }),
  /* @__PURE__ */ Object.freeze({ name: 'Rotor Ring', size: [0.72, 0.2, 0.72], center: [0, 0.32, 0], dir: [0.5, 0.5, 0.3], color: '#10b981' }),
  /* @__PURE__ */ Object.freeze({ name: 'Sensor Cap', size: [0.48, 0.24, 0.48], center: [0, 0.62, 0], dir: [0, 1.05, 0], color: '#f59e0b' })
]);

function boxPolygons(part, explode) {
  const [w, h, d] = Array.isArray(part.size) ? part.size.map((v) => num(v, 0.6)) : [0.8, 0.4, 0.8];
  const [cx, cy, cz] = Array.isArray(part.center) ? part.center.map((v) => num(v, 0)) : [0, 0, 0];
  const [dx, dy, dz] = Array.isArray(part.dir) ? part.dir.map((v) => num(v, 0)) : [0, 0.6, 0];
  const [ox, oy, oz] = [cx + dx * explode, cy + dy * explode, cz + dz * explode];
  const [hw, hh, hd] = [w / 2, h / 2, d / 2];
  const c = [
    [ox - hw, oy - hh, oz - hd], [ox + hw, oy - hh, oz - hd], [ox + hw, oy + hh, oz - hd], [ox - hw, oy + hh, oz - hd],
    [ox - hw, oy - hh, oz + hd], [ox + hw, oy - hh, oz + hd], [ox + hw, oy + hh, oz + hd], [ox - hw, oy + hh, oz + hd]
  ];
  const quads = [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]];
  const fill = String(part.color ?? '#6366f1');
  return quads.map((q) => ({ pts: q.map((idx) => c[idx]), fill, stroke: 'rgba(255,255,255,0.45)', alpha: 0.88 }));
}

function normalizedParts(raw) {
  const items = asArray(raw);
  if (!items.length) return DEFAULT_PARTS;
  return items.map((item, idx) => {
    const fallback = DEFAULT_PARTS[idx % DEFAULT_PARTS.length];
    if (typeof item === 'string') return { ...fallback, name: item };
    return { ...fallback, ...asObject(item) };
  });
}

function hashSeed(text) {
  let h = 0;
  const s = String(text ?? '');
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % 97;
}

export function geometryOf(kind, params, parts, explode, shaderText) {
  if (kind === 'sphere') return { ...sphereGeometry(params), parts: [] };
  if (kind === 'wave') return { ...waveGeometry(params), parts: [] };
  if (kind === 'helix') return { ...helixGeometry(params), parts: [] };
  if (kind === 'ouroboros') return { ...ouroborosGeometry(), parts: [] };
  if (kind === 'assembly') {
    const list = normalizedParts(parts);
    return { faces: list.flatMap((p) => boxPolygons(p, explode)), dots: [], parts: list };
  }
  if (kind === 'shader') return { ...waveGeometry(params, hashSeed(shaderText) + 3), parts: [] };
  return { ...torusGeometry(params), parts: [] };
}

export function paintSvg(svgEl, geom, state) {
  const items = [];
  for (const face of geom.faces) {
    const proj = face.pts.map((pt) => project(pt, state.yaw, state.pitch));
    const z = proj.reduce((sum, p) => sum + p.z, 0) / proj.length;
    const points = proj.map((p) => `${p.sx.toFixed(1)},${p.sy.toFixed(1)}`).join(' ');
    items.push({ z, svg: `<polygon points="${points}" fill="${face.fill}" stroke="${face.stroke}" stroke-width="0.7" />` });
  }
  for (const dot of geom.dots) {
    const p = project(dot.pt, state.yaw, state.pitch);
    items.push({ z: p.z, svg: `<circle cx="${p.sx.toFixed(1)}" cy="${p.sy.toFixed(1)}" r="${dot.r.toFixed(1)}" fill="${dot.fill}" />` });
  }
  items.sort((a, b) => b.z - a.z);
  svgEl.innerHTML = items.map((it) => it.svg).join('');
}

export function tryPaintShaderGl(canvas, shaderCode, state) {
  if (!shaderCode || typeof canvas.getContext !== 'function') return false;
  let gl = null;
  try { gl = canvas.getContext('webgl2'); } catch { return false; }
  if (!gl) return false;
  const vs = gl.createShader(gl.VERTEX_SHADER);
  gl.shaderSource(vs, '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}');
  gl.compileShader(vs);
  const fs = gl.createShader(gl.FRAGMENT_SHADER);
  const src = shaderCode.includes('#version')
    ? shaderCode
    : `#version 300 es\nprecision highp float;\nuniform vec2 u_resolution;\nuniform vec2 u_orbit;\nout vec4 fragColor;\n${shaderCode}\n`;
  gl.shaderSource(fs, src);
  gl.compileShader(fs);
  if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) return false;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.uniform2f(gl.getUniformLocation(prog, 'u_resolution'), canvas.width, canvas.height);
  gl.uniform2f(gl.getUniformLocation(prog, 'u_orbit'), state.yaw, state.pitch);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  return true;
}
