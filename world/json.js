/**
 * CloudCanvas - NeoTec, LLC, Richard Christopher
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Pure JSON value readers shared by World widgets so structured fields (`slots`,
 * `columns`, `rows`, `items`, `links`, `options`, `of`, `records`, `parts`) work
 * identically whether handed live JS arrays/objects or wire JSON strings.
 */

/** A value as an array, parsing JSON array strings and returning `[]` otherwise. */
export function asArray(value) {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string' || !value.trim().startsWith('[')) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** A value as a plain object, parsing JSON object strings and returning `{}` otherwise. */
export function asObject(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  if (typeof value !== 'string' || !value.trim().startsWith('{')) return {};
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}
