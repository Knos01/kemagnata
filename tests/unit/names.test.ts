import { expect, test } from "vitest";
import { readableNames, type Standing } from "../../src/web/names";

const at = (id: string, x: number, y: number, width = 100): Standing => ({ id, x, y, width });

test("names that do not touch are all shown", () => {
  expect(readableNames([at("a", 100, 200), at("b", 300, 200), at("c", 100, 400)], null)).toEqual(
    new Set(["a", "b", "c"]),
  );
});

test("of two names that touch, the first place keeps its own", () => {
  // Far enough apart for the dishes, not for the names.
  expect(readableNames([at("a", 100, 200), at("b", 170, 200)], null)).toEqual(new Set(["a"]));
  expect(readableNames([at("b", 170, 200), at("a", 100, 200)], null)).toEqual(new Set(["b"]));
});

test("a name does not cover the dish of another place", () => {
  // The dish of b stands where the name of a would be.
  expect(readableNames([at("a", 100, 200), at("b", 100, 145)], null)).toEqual(new Set(["b"]));
});

test("the selected place always shows its name and wins over the others", () => {
  const places = [at("a", 100, 200), at("b", 150, 200), at("c", 100, 145)];
  const shown = readableNames(places, "b");
  expect(shown).toContain("b");
  expect(shown).not.toContain("a");
});
