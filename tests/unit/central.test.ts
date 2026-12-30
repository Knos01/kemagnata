import { expect, test } from "vitest";
import { mostCentral } from "../../src/web/central";

test("the globe turns to a real place in the middle, also across the date line", () => {
  expect(mostCentral([])).toBeNull();
  const [lisbon, turin, tokyo] = [
    { lat: 38.7, lng: -9.1 },
    { lat: 45.1, lng: 7.7 },
    { lat: 35.7, lng: 139.7 },
  ];
  expect(mostCentral([lisbon!, tokyo!, turin!])).toEqual([7.7, 45.1]);
  const pacific = [170, 179, -170].map((lng) => ({ lat: 0, lng }));
  expect(mostCentral(pacific)).toEqual([179, 0]);
});
