import { expect, test } from "vitest";
import { flightDuration, LONGEST_FLIGHT } from "../../src/web/flight";

const globe = { lat: 45, lng: 7, zoom: 2 };
const trattoria = { lat: 45.07, lng: 7.68, zoom: 16 };
const tokyo = { lat: 35.6, lng: 139.6, zoom: 16 };

test("a flight lasts longer when there is more to cross, up to a limit", () => {
  const nearby = flightDuration(trattoria, { ...trattoria, lng: 7.69 });
  const fromTheGlobe = flightDuration(globe, trattoria);
  expect(nearby).toBeLessThan(900);
  expect(fromTheGlobe).toBeGreaterThan(nearby);
  expect(flightDuration(trattoria, tokyo)).toBe(LONGEST_FLIGHT);
  expect(LONGEST_FLIGHT).toBeLessThanOrEqual(1600);
});

test("a flight home lasts as long as the flight out, also across the date line", () => {
  expect(flightDuration(trattoria, globe)).toBe(flightDuration(globe, trattoria));
  const west = { lat: 0, lng: -179.9, zoom: 8 };
  const east = { lat: 0, lng: 179.9, zoom: 8 };
  expect(flightDuration(west, east)).toBeLessThan(900);
});
