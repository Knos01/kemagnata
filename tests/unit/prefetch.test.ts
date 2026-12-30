import { expect, test } from "vitest";
import { tilesAround } from "../../src/web/prefetch";

test("the four tiles around a place include its own and the closest neighbours", () => {
  const count = 2 ** 14;
  const x = ((7.6869 + 180) / 360) * count;
  const tiles = tilesAround({ lat: 45.0703, lng: 7.6869 });
  expect(tiles).toHaveLength(4);
  expect(new Set(tiles.map(([column]) => column))).toEqual(
    new Set([Math.round(x) - 1, Math.round(x)]),
  );
  expect(tiles.map(([column]) => column)).toContain(Math.floor(x));
});

test("tiles wrap at the date line and stop at the edge of the map", () => {
  const columns = tilesAround({ lat: 0, lng: -180 }).map(([x]) => x);
  expect(new Set(columns)).toEqual(new Set([2 ** 14 - 1, 0]));
  expect(tilesAround({ lat: 85.05112, lng: 0 }).every(([, y]) => y >= 0)).toBe(true);
});
