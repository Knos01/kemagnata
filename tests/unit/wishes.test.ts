import { expect, test } from "vitest";
import { parseWishes, toggleWish } from "../../src/shared/wishes";

test("only a list of ids is read back, each once", () => {
  expect(parseWishes('["a","b","a",3,null]')).toEqual(["a", "b"]);
  for (const broken of [null, "", "{", "null", '"a"', '{"a":true}']) {
    expect(parseWishes(broken)).toEqual([]);
  }
});

test("a mark is added, then removed", () => {
  expect(toggleWish(["a"], "b")).toEqual(["a", "b"]);
  expect(toggleWish(["a", "b"], "a")).toEqual(["b"]);
});
