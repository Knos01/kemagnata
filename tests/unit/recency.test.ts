import { expect, test } from "vitest";
import { addDays, isRecent, todayInRome } from "../../src/shared/recency";

test.each([
  ["2026-12-29", true],
  ["2026-06-30", true],
  ["2026-06-29", false], // Exactly six months is no longer "less than six months".
  ["2020-01-01", false],
])("a visit on %s seen on 2026-12-29 is recent: %s", (date, expected) => {
  expect(isRecent([date], "2026-12-29")).toBe(expected);
});

test("the cutoff uses the last day of a shorter month", () => {
  expect(isRecent(["2026-02-28"], "2026-08-31")).toBe(false);
  expect(isRecent(["2026-03-01"], "2026-08-31")).toBe(true);
});

test("the latest visit decides, and no visits means not recent", () => {
  expect(isRecent(["2020-01-01", "2026-12-01"], "2026-12-29")).toBe(true);
  expect(isRecent([], "2026-12-29")).toBe(false);
});

test("today follows the Rome calendar and days cross the year", () => {
  expect(todayInRome(new Date("2026-12-31T23:30:00Z"))).toBe("2027-01-01");
  expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
});
