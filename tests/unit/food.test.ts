import { expect, test } from "vitest";
import { foodFor } from "../../src/web/food";

test.each([
  ["Pizza napoletana", "🍕"],
  ["ramen giapponese", "🍜"],
  ["Caffè", "☕"],
  ["piemontese", "🍝"],
  ["qualcosa di nuovo", "🍽️"],
  ["", "🍽️"],
])("%s is drawn as %s", (cuisine, food) => {
  expect(foodFor(cuisine)).toBe(food);
});
