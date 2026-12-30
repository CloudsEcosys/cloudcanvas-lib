/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 */
export { matchesQuery, setDropTarget } from '../marks.js';

/** A host can mark matches in the authorized metadata it chose not to display.
 * Follow every real parent edge, including secondary paths. Each id is visited
 * at most once, even with a cycle or many paths to the same result. */
export function searchPaths(nodes, edges, query, supplied) {
  const wanted = query.trim().toLowerCase();
  if (!wanted) return null;
  const matches = new Set();
  for (const node of nodes) {
    const hit = supplied && typeof node.match === 'boolean' ? node.match : node.label.toLowerCase().includes(wanted);
    if (hit) matches.add(node.id);
  }
  const parents = new Map();
  for (const { from, to, kind } of edges) {
    if (kind !== 'parent') continue;
    if (!parents.has(to)) parents.set(to, []);
    parents.get(to).push(from);
  }
  const path = new Set(matches);
  for (const id of path) for (const parent of parents.get(id) ?? []) path.add(parent);
  return { matches, path };
}
