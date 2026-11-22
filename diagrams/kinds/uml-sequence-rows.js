/**
 * UML sequence diagram, its geometry: lifelines spaced so each message's words fit, the events (messages, notes,
 * interaction uses) top to bottom with room for each combined fragment's head, operand separators and foot, the
 * activation bars from each call to its reply, and each fragment's reach across the lifelines it covers.
 */
import { textWidth } from '../scene.js';
import { USEQ_PARTS_CONSTANTS, useqHalf, useqTagWidth } from './uml-sequence-parts.js';

const { USEQ_SIZE } = USEQ_PARTS_CONSTANTS;

/** How far a found or lost message runs from its dot to its lifeline. */
export function useqReach(message) {
  return Math.max(80, textWidth(message.label, USEQ_SIZE.words) + 40);
}

/** How far a frame stands left of the first lifeline it covers: room for its tag clear of that lifeline. */
export function useqLeftPad(tag) {
  return Math.max(USEQ_SIZE.pad, useqTagWidth(tag) + 12);
}

/** A note's box across, centred over the lifelines it is on; an interaction use's, its tag left of the first lifeline it covers. */
export function useqPlace(event, cols) {
  const xs = event.on.map((id) => cols.get(id));
  const [low, high] = [Math.min(...xs), Math.max(...xs)];
  if (event.type === 'ref') {
    const x = low - useqLeftPad('ref');
    return { x, w: Math.max(event.w, high + 30 - x) };
  }
  const w = Math.max(event.w, high - low + 48);
  return { x: (low + high) / 2 - w / 2, w };
}

/** The room an event needs between lifelines: [first, last, need] spans, by index. */
export function useqNeeds(event, index, heads) {
  const words = textWidth(event.label ?? '', USEQ_SIZE.words);
  if (event.type !== 'message') {
    const at = event.on.map((id) => index.get(id));
    const [i, j] = [Math.min(...at), Math.max(...at)];
    if (event.type === 'ref') return [[i - 1, i, useqLeftPad('ref') + 30], [i, j, event.w - useqLeftPad('ref') - 30], [j, j + 1, 60]];
    return i === j ? [[i - 1, i, event.w / 2 + 30], [i, i + 1, event.w / 2 + 30]] : [[i, j, event.w - 40]];
  }
  const [a, b] = [index.get(event.from), index.get(event.to)];
  if (event.outside === 'found') return [[b - 1, b, useqReach(event) + 40]];
  if (event.outside === 'lost') return [[a, a + 1, useqReach(event) + 40]];
  if (event.outside || (event.kind === 'destroy' && a === b)) return [];
  if (event.self) return [[a, a + 1, words + 70]];
  const head = event.kind === 'create' ? Math.max(...useqHalf(heads.get(event.to))) : 0;
  return [[Math.min(a, b), Math.max(a, b), words + 50 + head]];
}

/** How far an event reaches past the lifeline it starts on: a self-call's loop and words, a lost message's dot, a created head. */
export function useqOver(event, heads) {
  if (event.self) return 18 + Math.max(USEQ_SIZE.reach + 10, textWidth(event.label, USEQ_SIZE.words) + 4);
  if (event.outside === 'lost') return useqReach(event);
  return event.kind === 'create' && event.receiver ? useqHalf(heads.get(event.receiver))[1] : 0;
}

/**
 * The room a combined fragment needs round the lifelines it covers, so its frame never runs by one it does not: its
 * tag left of the first; its name from the first, each guard from the lifeline it covers, and what its events reach,
 * past the last; each a step more for every fragment inside it.
 */
export function useqFrameNeeds(f, events, index, heads) {
  const inside = events.slice(f.i0, f.i1 + 1);
  const at = useqCovered(f, events).map((id) => index.get(id));
  const [i, j, nest] = [Math.min(...at), Math.max(...at), f.inner * 14];
  const last = inside.filter((e) => e.type === 'message' && [e.from, e.receiver].includes([...index.keys()][j]));
  const right = USEQ_SIZE.pad + nest + Math.max(0, ...last.map((e) => useqOver(e, heads)));
  const found = inside.filter((e) => e.outside === 'found' && index.get(e.receiver) === i).map(useqReach);
  const guards = f.operands.filter((op) => op.guard).map((op) => [index.get(useqGuardOn(op, events)), j + 1, textWidth(op.guard, USEQ_SIZE.words) + nest + 40]);
  const caption = f.caption ? [[i, j + 1, textWidth(f.caption, USEQ_SIZE.words) + nest + 40]] : [];
  return [[j, j + 1, right + 30], ...guards, ...caption, [i - 1, i, useqLeftPad(f.tag) + nest + Math.max(0, ...found) + 30]];
}

/** The lifeline an operand's guard covers: the one its first event occurs on (17.6.4.2), a message's sender (else its receiver) or a box's first. */
export function useqGuardOn(op, events) {
  const event = events[op.i];
  return event.type === 'message' ? event.sender ?? event.receiver : event.on[0];
}

/** Each lifeline across, the first at 0: heads apart, then widened so each event's words and each fragment's frame fit between its lifelines. */
export function useqColumns(lifelines, heads, events, fragments) {
  const index = new Map(lifelines.map((item, k) => [item.id, k]));
  const gaps = lifelines.slice(1).map((item, k) => heads.get(lifelines[k].id).w / 2 + heads.get(item.id).w / 2 + USEQ_SIZE.gap);
  const needs = [...events.flatMap((event) => useqNeeds(event, index, heads)), ...fragments.flatMap((f) => useqFrameNeeds(f, events, index, heads))];
  const spans = needs.filter(([i, j]) => i >= 0 && j < lifelines.length && j > i);
  for (const [i, j, need] of spans.sort((a, b) => a[1] - a[0] - (b[1] - b[0]))) {
    const have = gaps.slice(i, j).reduce((sum, gap) => sum + gap, 0);
    if (have < need) for (let k = i; k < j; k += 1) gaps[k] += (need - have) / (j - i);
  }
  return new Map(lifelines.map((item, k) => [item.id, gaps.slice(0, k).reduce((sum, gap) => sum + gap, 0)]));
}

/** Whether fragment g stands inside fragment f: its events within f's, the earlier listed outside when they hold the same. */
export function useqInside(g, f) {
  if (f.i0 > g.i0 || g.i1 > f.i1) return false;
  return f.i0 !== g.i0 || f.i1 !== g.i1 ? true : f.n < g.n;
}

/** Each fragment with how many fragments deep its inside goes (0 when none stands inside it). */
export function useqNest(fragments) {
  const listed = fragments.map((f, n) => ({ ...f, n }));
  const inner = new Map();
  const depth = (f) => {
    if (!inner.has(f.n)) inner.set(f.n, Math.max(-1, ...listed.filter((g) => useqInside(g, f)).map(depth)) + 1);
    return inner.get(f.n);
  };
  return listed.map((f) => ({ ...f, inner: depth(f) }));
}

/** The room each event takes above and below its line: its words, a self-call's loop, a created head, a note's or ref's box. */
export function useqSizes(events, heads) {
  return events.map((event) => {
    if (event.type !== 'message') return [10, event.h + 10];
    if (event.self) return [28, 20 + USEQ_SIZE.loop];
    if (event.kind === 'create' && event.receiver) {
      const head = heads.get(event.receiver);
      return [Math.max(28, head.h / 2 + 6), head.bottom - head.h / 2 + 14];
    }
    return event.kind === 'destroy' ? [28, 26] : [28, 20];
  });
}

/** A fragment's head (with a row for its first guard) or an operand's separator where the cursor stands; the cursor after it. */
export function useqBreak(span, operand, y, f) {
  if (!operand) {
    span.top = y + 6;
    return y + USEQ_SIZE.head + (f.operands[0].guard ? USEQ_SIZE.guard : 0);
  }
  span.seps.push({ y: y + 8, guard: operand.guard, i: operand.i });
  return y + USEQ_SIZE.split;
}

/**
 * Each event's height, top to bottom from `start`; before an event, the heads of the fragments it opens and the
 * separators of the operands it begins (the outer first); after it, the feet of the fragments it closes (the inner first).
 */
export function useqRows(events, fragments, start, sizes) {
  const spans = new Map(fragments.map((f) => [f, { top: 0, bottom: 0, seps: [] }]));
  const ys = [];
  let y = start;
  events.forEach((event, i) => {
    const breaks = fragments.flatMap((f) => [...(f.i0 === i ? [[f, null]] : []), ...f.operands.filter((op, n) => n > 0 && op.i === i).map((op) => [f, op])]);
    for (const [f, op] of breaks.sort(([a], [b]) => b.inner - a.inner)) y = useqBreak(spans.get(f), op, y, f);
    ys.push(y + sizes[i][0]);
    y = ys[i] + sizes[i][1];
    for (const f of fragments.filter((one) => one.i1 === i).sort((a, b) => a.inner - b.inner)) [y += 12, spans.get(f).bottom = y, y += 4];
  });
  return { ys, spans, end: y + 16 };
}

/**
 * The activation bars: a call opens one on the lifeline called (nested one step right when it is already busy), its
 * reply closes it, a destruction ends them; a self-call adds a short nested one where its loop comes back; a call
 * never answered ends at that lifeline's last message.
 */
export function useqBars(messages) {
  const [open, bars] = [new Map(), []];
  for (const m of messages) {
    const stack = open.get(m.receiver) ?? [];
    if (m.kind === 'sync' && !m.self && m.receiver) open.set(m.receiver, [...stack, { id: m.receiver, caller: m.sender, y0: m.y - 6, depth: stack.length }]);
    if (m.self) bars.push({ id: m.from, y0: m.y + USEQ_SIZE.loop - 6, y1: m.y + USEQ_SIZE.loop + 18, depth: (open.get(m.from) ?? []).length });
    if (m.kind === 'reply' && m.sender) bars.push(...useqClose(open, m));
    if (m.kind === 'destroy' && m.receiver) bars.push(...useqEnd(open, m.receiver, m.y));
  }
  for (const [id, stack] of open) bars.push(...stack.map((bar) => ({ ...bar, y1: useqLast(messages, id, bar.y0) })));
  return bars;
}

/** A reply closes the bar its sender opened for the call from the one it answers (else its latest). */
export function useqClose(open, m) {
  const stack = open.get(m.sender) ?? [];
  const mine = stack.map((bar) => bar.caller).lastIndexOf(m.receiver);
  const k = mine >= 0 ? mine : stack.length - 1;
  if (k < 0) return [];
  open.set(m.sender, stack.filter((bar, n) => n !== k));
  return [{ ...stack[k], y1: m.y + 6 }];
}

/** A destruction ends every bar still open on the lifeline. */
export function useqEnd(open, id, y) {
  const stack = open.get(id) ?? [];
  open.delete(id);
  return stack.map((bar) => ({ ...bar, y1: y }));
}

/** Where a bar never answered ends: the lifeline's last message after it opened, or a short bar. */
export function useqLast(messages, id, y0) {
  const after = messages.map((m) => ((m.from === id || m.to === id) && m.y > y0 + 6 ? m.y : 0));
  return Math.max(y0 + 30, ...after.map((y) => y + 6));
}

/** Where an event reaches across: its lifelines, a self-call's loop and words, a found or lost dot, a created head, a box. */
export function useqEventXs(event, cols, heads) {
  if (event.type !== 'message') {
    const box = useqPlace(event, cols);
    return [box.x, box.x + box.w];
  }
  const [a, b] = [cols.get(event.from), cols.get(event.to)];
  if (event.outside === 'found') return [b - useqReach(event), b];
  if (event.outside === 'lost') return [a, a + useqReach(event)];
  if (event.outside) return [event.receiver ? b : a];
  if (event.self) return [a, a + 18 + Math.max(USEQ_SIZE.reach + 10, textWidth(event.label, USEQ_SIZE.words) + 4)];
  if (event.kind !== 'create') return [a, b];
  const [left, right] = useqHalf(heads.get(event.to));
  return [a, b - left, b + right];
}

/** The lifelines a fragment covers: those it names, and those its events are on. */
export function useqCovered(f, events) {
  const inside = events.slice(f.i0, f.i1 + 1);
  return [...new Set([...f.covers, ...inside.flatMap((e) => (e.type === 'message' ? [e.sender, e.receiver] : e.on)).filter(Boolean)])];
}

/**
 * Each fragment's reach across, the inner first: round what its events and lifelines reach (its tag clear left of
 * them), round the fragments inside it, and wide enough for its name beside its tag and its guards over their lifelines.
 */
export function useqBounds(fragments, events, cols, heads) {
  const out = new Map();
  for (const f of [...fragments].sort((a, b) => a.inner - b.inner)) {
    const xs = [...f.covers.map((id) => cols.get(id)), ...events.slice(f.i0, f.i1 + 1).flatMap((event) => useqEventXs(event, cols, heads))];
    const kids = fragments.filter((g) => g !== f && useqInside(g, f)).map((g) => out.get(g));
    const x0 = Math.min(Math.min(...xs) - useqLeftPad(f.tag), ...kids.map((kid) => kid.x0 - 14));
    const guards = f.operands.filter((op) => op.guard).map((op) => cols.get(useqGuardOn(op, events)) - 8 + textWidth(op.guard, USEQ_SIZE.words) + 16);
    const caption = f.caption ? x0 + useqTagWidth(f.tag) + 10 + textWidth(f.caption, USEQ_SIZE.words) + 16 : 0;
    out.set(f, { x0, x1: Math.max(Math.max(...xs) + USEQ_SIZE.pad, ...kids.map((kid) => kid.x1 + 14), x0 + useqTagWidth(f.tag) + 20, caption, ...guards) });
  }
  return out;
}

export const USEQ_ROWS_FUNCTIONS = [useqReach, useqLeftPad, useqPlace, useqNeeds, useqOver, useqFrameNeeds, useqGuardOn, useqColumns, useqInside, useqNest, useqSizes, useqBreak, useqRows, useqBars, useqClose, useqEnd, useqLast, useqEventXs, useqCovered, useqBounds];
