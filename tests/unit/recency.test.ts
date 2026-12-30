import { expect, test } from "vitest";
import { addDays, recentCutoff, todayInRome } from "../../src/shared/recency";

test.each([
  // A visit on 2026-06-29 is exactly six months old, so no longer "less than six months".
  ["2026-12-29", "2026-06-29"],
  ["2026-08-31", "2026-02-28"],
  ["2024-08-31", "2024-02-29"],
  ["2026-03-15", "2025-09-15"],
])("on %s, recent visits are those after %s", (today, cutoff) => {
  expect(recentCutoff(today)).toBe(cutoff);
});

test("today follows the Rome calendar and days cross the year", () => {
  expect(todayInRome(new Date("2026-12-31T23:30:00Z"))).toBe("2027-01-01");
  expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
});
