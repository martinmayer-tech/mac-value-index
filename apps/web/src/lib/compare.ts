// Side-by-side comparison of up to four listings in the find island.

/** Most listings one comparison holds. */
export const MAX_COMPARE = 4;

/** Adds `id` when the set has room, or removes it when present. */
export function toggleCompare(
  compare: readonly string[],
  id: string,
): readonly string[] {
  if (compare.includes(id)) {
    return compare.filter(existing => existing !== id);
  }
  return compare.length < MAX_COMPARE ? [...compare, id] : compare;
}

/** Known, distinct ids in order, at most MAX_COMPARE. */
export function cleanCompare(
  ids: readonly string[],
  known: ReadonlySet<string>,
): readonly string[] {
  return [...new Set(ids)].filter(id => known.has(id)).slice(0, MAX_COMPARE);
}
