import { expect, test } from "vitest";
import { matches, NO_FILTERS, type Filters } from "../../src/shared/filters";
import type { OwnerPlace } from "../../src/shared/place";

const place: OwnerPlace = {
  id: "1",
  name: "Caffè Finto",
  lat: 0,
  lng: 0,
  city: "Torino",
  country: "Italia",
  cuisine: "piemontese",
  priceLevel: 2,
  vegetarianOptions: false,
  veganOptions: true,
  occasions: ["amici"],
  tags: ["dehors"],
  review: "Agnolotti ottimi",
  visitedRecently: false,
  photos: [],
  verdict: "recommended",
  privateNote: "segreto",
  googleKey: null,
  visits: [],
};
const accepts = (filters: Partial<Filters>, target = place) =>
  matches(target, { ...NO_FILTERS, ...filters });

test("text ignores accents and case, and needs every word", () => {
  expect(accepts({ text: "caffe TORINO" })).toBe(true);
  expect(accepts({ text: "caffe roma" })).toBe(false);
});

test.each([
  [{ country: "Italia" }, { country: "Giappone" }],
  [{ city: "Torino" }, { city: "Roma" }],
  [{ cuisine: "piemontese" }, { cuisine: "ramen" }],
  [{ occasion: "amici" }, { occasion: "cena in due" }],
  [{ tag: "dehors" }, { tag: "vista" }],
  [{ maxPrice: 2 }, { maxPrice: 1 }],
  [{ verdict: "recommended" as const }, { verdict: "to_judge" as const }],
])("%o matches and %o does not", (accepted, refused) => {
  expect(accepts(accepted)).toBe(true);
  expect(accepts(refused)).toBe(false);
});

test("vegan options also satisfy the vegetarian filter, not the reverse", () => {
  expect(accepts({ vegetarian: true })).toBe(true);
  const vegetarianOnly = { ...place, vegetarianOptions: true, veganOptions: false };
  expect(accepts({ vegan: true }, vegetarianOnly)).toBe(false);
});

test("a place without a price is left out when a price is requested", () => {
  expect(accepts({ maxPrice: 4 }, { ...place, priceLevel: null })).toBe(false);
});

test("the marked places narrow the others only when asked", () => {
  const isWished = (id: string) => id === place.id;
  const wished = { ...NO_FILTERS, wished: true };
  expect(matches(place, wished, isWished)).toBe(true);
  expect(matches({ ...place, id: "2" }, wished, isWished)).toBe(false);
  expect(matches({ ...place, id: "2" }, NO_FILTERS, isWished)).toBe(true);
  expect(matches(place, { ...wished, text: "roma" }, isWished)).toBe(false);
});
