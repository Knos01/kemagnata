import type { GuestPlace, OwnerPlace, Verdict } from "./place";

export interface Filters {
  text: string;
  country: string;
  city: string;
  cuisine: string;
  occasion: string;
  tag: string;
  maxPrice: number | null;
  vegetarian: boolean;
  vegan: boolean;
  verdict: Verdict | "";
  /** Only the places the guest marked as "Voglio andarci". */
  wished: boolean;
}

export const NO_FILTERS: Filters = {
  text: "",
  country: "",
  city: "",
  cuisine: "",
  occasion: "",
  tag: "",
  maxPrice: null,
  vegetarian: false,
  vegan: false,
  verdict: "",
  wished: false,
};

/** Lowercase without accents, so "caffe" finds "Caffè". */
export function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/** Whether two names differ only in case or accents. */
export const sameLabel = (a: string, b: string) => normalize(a) === normalize(b);

function searchableText(place: GuestPlace): string {
  const fields = [place.name, place.city, place.country, place.cuisine, place.review];
  return normalize([...fields, ...place.occasions, ...place.tags].join(" "));
}

export function matches(
  place: GuestPlace | OwnerPlace,
  filters: Filters,
  isWished: (id: string) => boolean = () => false,
): boolean {
  const words = normalize(filters.text).split(/\s+/).filter(Boolean);
  const haystack = searchableText(place);
  return (
    words.every((word) => haystack.includes(word)) &&
    (!filters.country || sameLabel(place.country, filters.country)) &&
    (!filters.city || sameLabel(place.city, filters.city)) &&
    (!filters.cuisine || sameLabel(place.cuisine, filters.cuisine)) &&
    (!filters.occasion || place.occasions.includes(filters.occasion)) &&
    (!filters.tag || place.tags.includes(filters.tag)) &&
    // A place without a price cannot be shown as "at most this expensive".
    (filters.maxPrice === null ||
      (place.priceLevel !== null && place.priceLevel <= filters.maxPrice)) &&
    (!filters.vegetarian || place.vegetarianOptions || place.veganOptions) &&
    (!filters.vegan || place.veganOptions) &&
    (!filters.verdict || ("verdict" in place && place.verdict === filters.verdict)) &&
    (!filters.wished || isWished(place.id))
  );
}
