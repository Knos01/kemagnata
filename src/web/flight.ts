import type { Coordinates } from "../shared/coordinates";

type View = Coordinates & { zoom: number };

export const LONGEST_FLIGHT = 1600;
const TAKE_OFF = 450;
const PER_ZOOM_LEVEL = 65;
const TILE_SIZE = 512;
const SCREEN = 1000;

/** Milliseconds between two views: short for a hop, never long enough to wait for. */
export function flightDuration(from: View, to: View): number {
  const turn = Math.abs(from.lng - to.lng) % 360;
  const degrees = Math.hypot(from.lat - to.lat, Math.min(turn, 360 - turn));
  // The camera climbs until both ends fit, so distance counts in zoom levels too, up and down.
  const pixels = (degrees / 360) * TILE_SIZE * 2 ** Math.min(from.zoom, to.zoom);
  const climb = 2 * Math.log2(1 + pixels / SCREEN);
  const levels = Math.abs(from.zoom - to.zoom) + climb;
  return Math.min(LONGEST_FLIGHT, Math.round(TAKE_OFF + PER_ZOOM_LEVEL * levels));
}
