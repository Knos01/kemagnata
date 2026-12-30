import { expect, test } from "vitest";
import { parseCoordinates } from "../../src/shared/coordinates";

test.each([
  ["45.4642, 9.19", 45.4642, 9.19],
  ["-33.86,151.2", -33.86, 151.2],
  ["https://www.google.com/maps/@45.4,9.1,17z", 45.4, 9.1],
  ["https://www.google.com/maps?q=45.4%2C9.1", 45.4, 9.1],
  // The pin wins over the centre of the view.
  ["https://www.google.com/maps/place/X/@45.1,9.2,17z/data=!3m1!4b1!3d45.5!4d9.6", 45.5, 9.6],
  ["https://www.google.com/maps/search/45.46,+9.19", 45.46, 9.19],
  ["https://maps.google.com/maps?q=loc:45.46,9.19", 45.46, 9.19],
  ["https://www.google.com/maps/dir/45.1,9.1/45.4642,9.19/@45.0,8.0,12z", 45.4642, 9.19],
])("reads a position from %s", (text, lat, lng) => {
  expect(parseCoordinates(text)).toEqual({ kind: "found", coordinates: { lat, lng } });
});

test("explains short links and rejects anything else", () => {
  expect(parseCoordinates("https://maps.app.goo.gl/abc").kind).toBe("short-link");
  const directions = "https://www.google.com/maps/dir/Torino/Milano/@45.2,8.4,9z";
  expect(parseCoordinates(directions).kind).toBe("not-found");
  const fromHere = "https://www.google.com/maps/dir/45.1,9.1/Trattoria+Rossi/@45.2,8.4,9z";
  expect(parseCoordinates(fromHere).kind).toBe("not-found");
  expect(parseCoordinates("trattoria").kind).toBe("not-found");
  expect(parseCoordinates("120, 9").kind).toBe("not-found");
});
