import type { Coordinates } from "./coordinates";

const EARTH_RADIUS_METERS = 6_371_009;
const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** As the crow flies, on a sphere (haversine). */
export function distanceInMeters(a: Coordinates, b: Coordinates): number {
  const h =
    Math.sin(radians(b.lat - a.lat) / 2) ** 2 +
    Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(radians(b.lng - a.lng) / 2) ** 2;
  // Rounding can push opposite points just over 1.
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(Math.min(1, h)));
}

/** A new list, nearest first. Equal distances keep the given order. */
export function nearestFirst<P extends Coordinates>(places: readonly P[], from: Coordinates) {
  return places
    .map((place) => ({ place, meters: distanceInMeters(from, place) }))
    .sort((a, b) => a.meters - b.meters);
}

/** "350 m", "2,4 km", "120 km": no more precise than a phone position is. */
export function formatDistance(meters: number): string {
  const rounded = Math.max(10, Math.round(meters / 10) * 10);
  if (rounded < 1000) return `${rounded} m`;
  const kilometers = meters / 1000;
  const text = kilometers.toLocaleString("it-IT", {
    maximumFractionDigits: kilometers < 10 ? 1 : 0,
    useGrouping: "always",
  });
  return `${text} km`;
}
