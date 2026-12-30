import { expect, test } from "vitest";
import { distanceInMeters, formatDistance, nearestFirst } from "../../src/shared/distance";

const turin = { lat: 45.0703, lng: 7.6869 };
const lisbon = { lat: 38.7223, lng: -9.1393 };
const tokyo = { lat: 35.6762, lng: 139.6503 };

test("the distance follows the sphere, also across the date line and between the poles", () => {
  expect(distanceInMeters(turin, turin)).toBe(0);
  expect(distanceInMeters({ lat: 0, lng: 0 }, { lat: 1, lng: 0 })).toBeCloseTo(111_195, -1);
  expect(distanceInMeters({ lat: 0, lng: 179.5 }, { lat: 0, lng: -179.5 })).toBeCloseTo(
    111_195,
    -1,
  );
  expect(distanceInMeters({ lat: 90, lng: 0 }, { lat: -90, lng: 0 })).toBeCloseTo(20_015_115, -1);
});

test("the nearest place comes first and the given list stays as it was", () => {
  const places = [tokyo, lisbon, turin];
  const sorted = nearestFirst(places, turin);
  expect(sorted.map(({ place }) => place)).toEqual([turin, lisbon, tokyo]);
  expect(sorted[0]!.meters).toBe(0);
  expect(places).toEqual([tokyo, lisbon, turin]);
});

test("places at the same distance keep their order", () => {
  const [first, second] = [{ ...lisbon }, { ...lisbon }];
  const [a, b] = nearestFirst([first, second], turin);
  expect(a!.place).toBe(first);
  expect(b!.place).toBe(second);
});

test.each([
  [0, "10 m"],
  [349, "350 m"],
  [994, "990 m"],
  [996, "1 km"],
  [2_449, "2,4 km"],
  [9_960, "10 km"],
  [12_600, "13 km"],
  [9_869_700, "9.870 km"],
])("%d metres read as %s", (meters, text) => {
  expect(formatDistance(meters)).toBe(text);
});
