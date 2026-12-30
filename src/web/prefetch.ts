import type { Coordinates } from "../shared/coordinates";

/** The most detailed tiles of the map source. */
const DETAIL_ZOOM = 14;

/** The four most detailed tiles whose shared corner is closest to a place, as [x, y]. */
export function tilesAround({ lat, lng }: Coordinates): [number, number][] {
  const count = 2 ** DETAIL_ZOOM;
  const x = ((lng + 180) / 360) * count;
  const y = ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * count;
  const [left, top] = [Math.round(x) - 1, Math.round(y) - 1];
  return [
    [left, top],
    [left + 1, top],
    [left, top + 1],
    [left + 1, top + 1],
  ]
    .filter(([, row]) => row! >= 0 && row! < count)
    .map(([column, row]) => [(column! + count) % count, row!]);
}

/**
 * Ask for the streets of a place before flying to it. The flight itself asks for dozens of tiles
 * that it leaves behind, and they would delay the ones where it lands. The browser cache keeps
 * these until the map wants them.
 */
export function prefetchStreets(place: Coordinates, template: string | undefined) {
  if (!template) return; // The map does not know its tiles yet.
  for (const [x, y] of tilesAround(place)) {
    const url = template
      .replace("{z}", String(DETAIL_ZOOM))
      .replace("{x}", String(x))
      .replace("{y}", String(y));
    // The Worker types, shared by the whole project, do not know the browser's "priority".
    fetch(url, { method: "GET", priority: "high" } as RequestInit)
      .then((response) => response.arrayBuffer()) // Read to the end, or it is not cached.
      .catch(() => {}); // The map asks again and handles its own failures.
  }
}
