import type { GuestPlace } from "../shared/place";
import { cityAndCountry } from "./labels";

const KEY = "posto";

/** The place goes after the "#": browsers do not send that part to the server. */
export const placeFragment = (id: string) => `#${new URLSearchParams({ [KEY]: id })}`;

export const linkedPlace = (fragment: string): string | null =>
  new URLSearchParams(fragment.slice(1)).get(KEY) || null;

/**
 * Google Maps shows a place found by name with its card, a position only as numbers. Without a city
 * the name alone could open another place with the same name, so the position is safer.
 */
export function mapsLink(place: Pick<GuestPlace, "name" | "city" | "country" | "lat" | "lng">) {
  const query = place.city
    ? `${place.name}, ${cityAndCountry(place)}`
    : `${place.lat},${place.lng}`;
  return `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query })}`;
}
