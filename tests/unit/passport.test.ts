import { expect, test } from "vitest";
import { matches, NO_FILTERS } from "../../src/shared/filters";
import type { GuestPlace } from "../../src/shared/place";
import { hasStamp, passport, summary, toggleStamp } from "../../src/web/passport";

let nextId = 0;
const place = (cuisine: string, city: string, country: string): GuestPlace => ({
  id: String(nextId++),
  name: "Locanda Inventata",
  lat: 0,
  lng: 0,
  city,
  country,
  cuisine,
  priceLevel: null,
  vegetarianOptions: false,
  veganOptions: false,
  occasions: [],
  tags: [],
  review: "",
  visitedRecently: false,
  photos: [],
});

const places = [
  place("caffe", "Forlì", "Italia"),
  place("Caffè", "forli", "italia"),
  place("Caffè", "Kyoto", "Giappone"),
  place("ramen", "Kyoto", "Giappone"),
  place("", " ", ""),
];

test("spellings of the same thing share a stamp, and empty fields leave none", () => {
  expect(passport(places)).toEqual({
    cuisine: [
      { label: "Caffè", count: 3 },
      { label: "ramen", count: 1 },
    ],
    city: [
      { label: "Forlì", count: 2 },
      { label: "Kyoto", count: 2 },
    ],
    country: [
      { label: "Giappone", count: 2 },
      { label: "Italia", count: 2 },
    ],
  });
});

test.each([
  [places, "5 posti, 2 città, 2 paesi"],
  [places.slice(0, 1), "1 posto, 1 città, 1 paese"],
  [places.slice(4), "1 posto"],
  [[], "0 posti"],
])("the summary counts in correct Italian", (some, text) => {
  expect(summary(some)).toBe(text);
});

test("a stamp narrows to exactly the places it counts, whatever their spelling", () => {
  const stamps = passport(places);
  for (const kind of ["cuisine", "city", "country"] as const) {
    for (const { label, count } of stamps[kind]) {
      const filters = toggleStamp(places, NO_FILTERS, kind, label);
      expect(places.filter((item) => matches(item, filters))).toHaveLength(count);
      expect(hasStamp(filters, kind, label)).toBe(true);
      expect(toggleStamp(places, filters, kind, label)).toEqual(NO_FILTERS);
    }
  }
  expect(hasStamp(NO_FILTERS, "city", "Kyoto")).toBe(false);
});

test("a city and a country stay together only when a place has both", () => {
  const italy = toggleStamp(places, { ...NO_FILTERS, text: "x" }, "country", "Italia");
  const inItaly = toggleStamp(places, italy, "city", "Forlì");
  expect(inItaly).toEqual({ ...NO_FILTERS, text: "x", country: "Italia", city: "Forlì" });
  expect(toggleStamp(places, inItaly, "city", "Forlì")).toEqual(italy);
  expect(toggleStamp(places, inItaly, "city", "Kyoto")).toMatchObject({
    country: "",
    city: "Kyoto",
  });
  expect(toggleStamp(places, inItaly, "country", "Giappone")).toMatchObject({
    country: "Giappone",
    city: "",
  });
});
