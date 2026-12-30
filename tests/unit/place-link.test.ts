import { expect, test } from "vitest";
import { linkedPlace, mapsLink, placeFragment } from "../../src/web/place-link";

test("a fragment leads back to the place it was made for", () => {
  for (const id of ["demo-1", "a b&c=d#è%"]) expect(linkedPlace(placeFragment(id))).toBe(id);
});

test.each(["", "#", "#posto=", "#altro=1", "#posto"])("%s names no place", (fragment) => {
  expect(linkedPlace(fragment)).toBe(null);
});

test("a damaged fragment is an unknown place, not an error", () => {
  expect(linkedPlace("#posto=%E0%A4%A")).toBeTruthy();
});

test("Google Maps is asked for the place by name, or by position when the city is unknown", () => {
  const place = { name: "Caffè & Olio #1", city: "Forlì", country: "Italia", lat: 1.5, lng: -2 };
  const queryOf = (link: string) => new URL(link).searchParams.get("query");
  expect(queryOf(mapsLink(place))).toBe("Caffè & Olio #1, Forlì, Italia");
  expect(queryOf(mapsLink({ ...place, country: "" }))).toBe("Caffè & Olio #1, Forlì");
  expect(queryOf(mapsLink({ ...place, city: "" }))).toBe("1.5,-2");
});
