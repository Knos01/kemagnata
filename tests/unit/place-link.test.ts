import { expect, test } from "vitest";
import { linkedPlace, placeFragment } from "../../src/web/place-link";

test("a fragment leads back to the place it was made for", () => {
  for (const id of ["demo-1", "a b&c=d#è%"]) expect(linkedPlace(placeFragment(id))).toBe(id);
});

test.each(["", "#", "#posto=", "#altro=1", "#posto"])("%s names no place", (fragment) => {
  expect(linkedPlace(fragment)).toBe(null);
});

test("a damaged fragment is an unknown place, not an error", () => {
  expect(linkedPlace("#posto=%E0%A4%A")).toBeTruthy();
});
