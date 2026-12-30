import type { Coordinates } from "../shared/coordinates";

/** The place closest to the middle of all others, measured on the sphere, as [lng, lat]. */
export function mostCentral(places: Coordinates[]): [number, number] | null {
  const points = places.map(({ lat, lng }) => {
    const [phi, lambda] = [(lat * Math.PI) / 180, (lng * Math.PI) / 180];
    return [Math.cos(phi) * Math.cos(lambda), Math.cos(phi) * Math.sin(lambda), Math.sin(phi)];
  });
  const sum = [0, 1, 2].map((axis) => points.reduce((total, point) => total + point[axis]!, 0));
  let best: { score: number; place: Coordinates } | null = null;
  points.forEach((point, index) => {
    const score = point.reduce((total, value, axis) => total + value * sum[axis]!, 0);
    if (!best || score > best.score) best = { score, place: places[index]! };
  });
  const found = best as { place: Coordinates } | null;
  return found && [found.place.lng, found.place.lat];
}
