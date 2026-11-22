/**
 * One diagram drawn: the input made whole for its kind, the kind's `draw` asked for a scene, and the scene checked.
 * Whatever a kind does wrong, the person sees a plain message in its frame, never a broken page.
 *
 * The input a kind's `draw(input)` is given, always whole:
 *   { title, items: [{ id, title, body, fields, card }], links: [{ from, to, label, fields }], options }
 * `items` are the cards the diagram shows (or, with `card: false`, a node only the diagram has); `fields` are what
 * the diagram says for each (a parent, a lane, a start date, a value …) over what the card itself holds. `links`
 * are the lines among them: the cards' own, and the diagram's. `options` are the kind's, over its defaults.
 */
import { TONES, TYPE, textWidth } from './scene.js';

/** The input, made whole: only items with ids, only links between them, the kind's defaults under what was given. */
export function inputOf(kind, input) {
  const items = (Array.isArray(input?.items) ? input.items : []).filter((item) => item && typeof item.id === 'string' && item.id)
    .map((item) => ({ id: item.id, title: String(item.title ?? item.id), body: String(item.body ?? ''), fields: { ...(item.fields ?? {}) }, card: item.card !== false }));
  const ids = new Set(items.map((item) => item.id));
  const links = (Array.isArray(input?.links) ? input.links : []).filter((link) => ids.has(link?.from) && ids.has(link?.to))
    .map((link) => ({ from: link.from, to: link.to, label: String(link.label ?? ''), fields: { ...(link.fields ?? {}) } }));
  return { title: String(input?.title ?? ''), items, links, options: { ...(kind.options ?? {}), ...(input?.options ?? {}) } };
}

/** A frame with words in it, for a diagram that has nothing to draw or could not be drawn. */
export function emptyScene(words) {
  return { w: 420, h: 120, shapes: [{ t: 'area', x: 0, y: 0, w: 420, h: 120, tone: 'edge', fill: 0.05, dash: 'dashed' }, { t: 'text', x: 210, y: 66, text: words, anchor: 'middle', size: TYPE.text, muted: true }] };
}

/** Whether a scene is one the renderer can draw: a finite size, and shapes of the kinds there are. */
export function sceneFault(scene) {
  const kinds = ['box', 'line', 'area', 'text', 'plate', 'poly', 'arc', 'symbol', 'dot'];
  if (!scene || !Number.isFinite(scene.w) || !Number.isFinite(scene.h) || scene.w <= 0 || scene.h <= 0) return 'it has no size';
  if (!Array.isArray(scene.shapes)) return 'it has no shapes';
  const odd = scene.shapes.find((s) => !kinds.includes(s?.t));
  return odd ? `a shape of no known kind (${String(odd?.t)})` : '';
}

/** A kind's scene for an input, or a frame saying why there is none. `kinds` are the kinds' data, `draws` their draw functions by name. */
export function drawScene(kinds, draws, name, input) {
  const kind = kinds.find((each) => each.name === name);
  if (!kind) return emptyScene(`no kind of diagram called "${name}"`);
  const ready = inputOf(kind, input);
  if (ready.items.length === 0) return emptyScene('nothing to draw yet: name the cards it shows');
  try {
    const scene = draws[kind.draw](ready);
    const fault = sceneFault(scene);
    return fault ? emptyScene(`this ${kind.title.toLowerCase()} could not be drawn: ${fault}`) : scene;
  } catch (error) {
    return emptyScene(`this ${kind.title.toLowerCase()} could not be drawn: ${error.message}`);
  }
}

/** The frame around a drawn diagram: its title over it, on the dark panel, with room for the scene and the whole title. */
export function framed(scene, title) {
  const head = title ? TYPE.title * 2.2 : 0;
  const w = Math.max(scene.w + 32, title ? Math.ceil(textWidth(title, TYPE.title + 2) * 1.08) + 32 : 0);
  return {
    w, h: scene.h + head + 32,
    shapes: [
      { t: 'area', x: 0, y: 0, w, h: scene.h + head + 32, tone: TONES.edge, fill: 0.35, r: 10 },
      ...(title ? [{ t: 'text', x: 16, y: TYPE.title + 12, text: title, size: TYPE.title + 2, weight: 700 }] : []),
      ...scene.shapes.map((s) => ({ ...s, ...(s.points ? { points: s.points.map(([x, y]) => [x + 16, y + 16 + head]) } : s.t === 'arc' ? { cx: s.cx + 16, cy: s.cy + 16 + head } : { x: s.x + 16, y: s.y + 16 + head }) }))
    ]
  };
}
