export interface Coordinates {
  lat: number;
  lng: number;
}

export type CoordinatesResult =
  { kind: "found"; coordinates: Coordinates } | { kind: "short-link" } | { kind: "not-found" };

const NUMBER = String.raw`(-?\d{1,3}(?:\.\d+)?)`;
const PAIR = String.raw`${NUMBER},[+\s]*${NUMBER}`;

// Ordered by precision: the pin of the place comes before the centre of the view.
const PATTERNS = [
  new RegExp(`!3d${NUMBER}!4d${NUMBER}`),
  new RegExp(String.raw`[?&](?:q|query|ll|destination)=(?:loc:)?${PAIR}`),
  new RegExp(String.raw`/maps/(?:search|place)/(?:[^?]*/)?${PAIR}(?=[/?]|$)`),
  // Only the last stop of a directions link: an earlier one may be the home of the owner.
  new RegExp(String.raw`/maps/dir/(?:[^?]*/)?${PAIR}(?=/?(?:[@?]|data=|$))`),
  // The view of a directions link is somewhere along the route, not at the place.
  new RegExp(String.raw`^(?!.*/maps/dir/).*@${NUMBER},${NUMBER}`),
  new RegExp(String.raw`^\s*${NUMBER}\s*,\s*${NUMBER}\s*$`),
];

/** Read a position from "lat, lng" or a full Google Maps link, without any network call. */
export function parseCoordinates(text: string): CoordinatesResult {
  const decoded = text.replace(/%2C/gi, ",");
  for (const pattern of PATTERNS) {
    const match = pattern.exec(decoded);
    if (!match) continue;
    const lat = Number(match[1]);
    const lng = Number(match[2]);
    if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      return { kind: "found", coordinates: { lat, lng } };
    }
  }
  if (/\b(maps\.app\.goo\.gl|goo\.gl\/maps)\//.test(text)) return { kind: "short-link" };
  return { kind: "not-found" };
}
