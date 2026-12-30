import { sameLabel } from "../shared/filters";
import type { GuestPlace } from "../shared/place";

export type StampKind = "cuisine" | "city" | "country";
export interface Stamp {
  label: string;
  count: number;
}

/** One stamp for each different name, most frequent first, in its most common spelling. */
function stamps(names: string[]): Stamp[] {
  const groups: Map<string, number>[] = [];
  for (const name of names.map((text) => text.trim()).filter(Boolean)) {
    let spellings = groups.find((group) => sameLabel([...group.keys()][0]!, name));
    if (!spellings) groups.push((spellings = new Map()));
    spellings.set(name, (spellings.get(name) ?? 0) + 1);
  }
  return groups
    .map((spellings) => ({
      label: [...spellings].reduce((best, next) => (next[1] > best[1] ? next : best))[0],
      count: [...spellings.values()].reduce((total, count) => total + count, 0),
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "it"));
}

export const passport = (places: GuestPlace[]): Record<StampKind, Stamp[]> => ({
  cuisine: stamps(places.map((place) => place.cuisine)),
  city: stamps(places.map((place) => place.city)),
  country: stamps(places.map((place) => place.country)),
});

export const countPlaces = (count: number) => `${count} ${count === 1 ? "posto" : "posti"}`;

export function summary(places: GuestPlace[]): string {
  const { city, country } = passport(places);
  return [
    countPlaces(places.length),
    city.length > 0 && `${city.length} città`,
    country.length > 0 && `${country.length} ${country.length === 1 ? "paese" : "paesi"}`,
  ]
    .filter(Boolean)
    .join(", ");
}
