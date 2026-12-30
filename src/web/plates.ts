import { Marker, type Map as MapLibreMap } from "maplibre-gl";
import type { GuestPlace } from "../shared/place";
import { foodFor } from "./food";
import { readableNames } from "./names";

interface Plate {
  marker: Marker;
  button: HTMLButtonElement;
  name: HTMLSpanElement;
  look: string;
  width: number;
}

const NAMES_INTERVAL = 120;

/** A dish on a stick. */
export function dish(food: string): HTMLSpanElement {
  const element = document.createElement("span");
  element.className = "dish-top";
  element.setAttribute("aria-hidden", "true");
  element.textContent = food;
  return element;
}

/** Everything that changes how a plate is drawn; its position is not part of it. */
const lookOf = (place: GuestPlace) => {
  const verdict = "verdict" in place ? String(place.verdict) : "";
  return JSON.stringify([place.name, place.cuisine, place.visitedRecently, verdict]);
};

/** The plates on the map and their names. A plate stays in the page as long as its place does. */
export class Plates {
  #map: MapLibreMap;
  #onselect: (id: string) => void;
  #plates = new Map<string, Plate>();
  #order: string[] = [];
  #selectedId: string | null = null;
  #arrangedAt = 0;

  constructor(map: MapLibreMap, onselect: (id: string) => void) {
    this.#map = map;
    this.#onselect = onselect;
    map.on("move", () => {
      if (performance.now() - this.#arrangedAt > NAMES_INTERVAL) this.#arrangeNames();
    });
    map.on("moveend", () => this.#arrangeNames());
    map.on("idle", () => this.#arrangeNames());
    map.on("remove", () => {
      this.#plates.clear();
      this.#order = [];
    });
    // The names get their real width when their font arrives.
    void document.fonts.ready.then(() => this.#measure([...this.#plates.values()]));
  }

  show(places: GuestPlace[]) {
    const ids = new Set(places.map((place) => place.id));
    for (const id of this.#plates.keys()) if (!ids.has(id)) this.#remove(id);
    const added: Plate[] = [];
    for (const place of places) {
      const look = lookOf(place);
      const previous = this.#plates.get(place.id);
      if (previous?.look === look) {
        previous.marker.setLngLat([place.lng, place.lat]);
        continue;
      }
      this.#remove(place.id);
      const plate = this.#create(place, look);
      this.#plates.set(place.id, plate);
      added.push(plate);
    }
    this.#order = [
      ...places.filter((place) => place.visitedRecently),
      ...places.filter((place) => !place.visitedRecently),
    ].map((place) => place.id);
    this.#measure(added);
  }

  select(id: string | null) {
    this.#selectedId = id;
    for (const [plateId, plate] of this.#plates) this.#mark(plateId, plate);
    this.#arrangeNames();
  }

  #mark(id: string, { button, marker }: Plate) {
    button.classList.toggle("selected", id === this.#selectedId);
    marker.getElement().classList.toggle("in-front", id === this.#selectedId);
  }

  #remove(id: string) {
    this.#plates.get(id)?.marker.remove();
    this.#plates.delete(id);
  }

  #create(place: GuestPlace, look: string): Plate {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "plate";
    if ("verdict" in place) button.dataset.verdict = String(place.verdict);
    button.classList.toggle("recent", place.visitedRecently);
    button.dataset.id = place.id;
    button.setAttribute("aria-label", place.name);
    button.addEventListener("click", () => this.#onselect(place.id));
    const name = document.createElement("span");
    name.className = "plate-name";
    name.setAttribute("aria-hidden", "true");
    name.textContent = place.name;
    button.append(dish(foodFor(place.cuisine)), name);

    // MapLibre rewrites the style of the outer element at every frame. A plain element with few
    // rules of its own makes that several times cheaper than doing it to the button.
    const element = document.createElement("div");
    element.append(button);
    const marker = new Marker({ element, anchor: "bottom", opacityWhenCovered: "0" })
      .setLngLat([place.lng, place.lat])
      .addTo(this.#map);
    const plate = { marker, button, name, look, width: 0 };
    this.#mark(place.id, plate);
    return plate;
  }

  /** The only place that reads the layout: when plates are added, never while the map moves. */
  #measure(plates: Plate[]) {
    for (const plate of plates) plate.width = plate.name.offsetWidth;
    this.#arrangeNames();
  }

  #arrangeNames() {
    this.#arrangedAt = performance.now();
    // Unlike clientWidth, the written style does not force a layout. The pixels of the canvas are
    // no measure: MapLibre keeps them under a limit on large sharp screens.
    const { width, height } = this.#map.getCanvas().style;
    const [right, bottom] = [parseFloat(width), parseFloat(height)];
    const standing = [];
    for (const id of this.#order) {
      const { marker, width } = this.#plates.get(id)!;
      if (marker.getElement().classList.contains("maplibregl-marker-covered")) continue;
      const { x, y } = this.#map.project(marker.getLngLat());
      if (x < 0 || y < 0 || x > right || y > bottom) continue;
      standing.push({ id, x, y, width });
    }
    const shown = readableNames(standing, this.#selectedId);
    for (const [id, { button }] of this.#plates) button.classList.toggle("named", shown.has(id));
  }
}
