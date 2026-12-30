/** A plate on the screen: where its stick touches the ground, and how wide its name is. */
export interface Standing {
  id: string;
  x: number;
  y: number;
  width: number;
}

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/* These follow the sizes of .plate and .plate-name in app.css. */
const DISH = 44;
const PLATE = 58;
const NAME = 24;
const GAP = 4;
/** The selected dish is larger, so its name stands higher. */
const LIFT = 20;

const box = (x: number, width: number, bottom: number, height: number): Box => ({
  left: x - width / 2,
  right: x + width / 2,
  top: bottom - height,
  bottom,
});
const nameBox = ({ x, y, width }: Standing, lift = 0) =>
  box(x, width + GAP, y - PLATE - lift, NAME + GAP);
const dishBox = ({ x, y }: Standing) => box(x, DISH, y - PLATE + DISH, DISH);

const touch = (a: Box, b: Box) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/**
 * The places whose name can be read without covering another name or another dish. Earlier places
 * win, and the selected one always shows its name.
 */
export function readableNames(places: Standing[], selectedId: string | null): Set<string> {
  const dishes = places.map((place) => ({ id: place.id, box: dishBox(place) }));
  const first = places.filter((place) => place.id === selectedId);
  // The space of the enlarged dish belongs to it too.
  const taken = first.flatMap((place) => [
    nameBox(place, LIFT),
    box(place.x, DISH * 1.35, place.y - PLATE + DISH, DISH + LIFT),
  ]);
  const shown = new Set(first.map((place) => place.id));
  for (const place of places) {
    if (shown.has(place.id)) continue;
    const name = nameBox(place);
    if (taken.some((other) => touch(name, other))) continue;
    if (dishes.some((dish) => dish.id !== place.id && touch(name, dish.box))) continue;
    taken.push(name);
    shown.add(place.id);
  }
  return shown;
}
