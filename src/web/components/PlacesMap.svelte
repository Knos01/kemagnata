<script lang="ts">
  import {
    AttributionControl,
    LngLatBounds,
    Map as MapLibreMap,
    Marker,
    NavigationControl,
    setWorkerUrl,
    type JumpToOptions,
  } from "maplibre-gl";
  import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
  import "maplibre-gl/dist/maplibre-gl.css";
  import { onMount, untrack } from "svelte";
  import { mostCentral } from "../central";
  import { foodFor } from "../food";
  import { MAP_STYLE } from "../map-style";
  import type { Coordinates } from "../../shared/coordinates";
  import type { GuestPlace } from "../../shared/place";

  setWorkerUrl(workerUrl);

  interface Props {
    places: GuestPlace[];
    selectedId: string | null;
    draft: Coordinates | null;
    picking: boolean;
    onselect: (id: string) => void;
    onpick: (coordinates: Coordinates) => void;
  }
  let { places, selectedId, draft, picking, onselect, onpick }: Props = $props();

  type Camera = Pick<JumpToOptions, "center" | "zoom" | "pitch" | "bearing" | "padding">;

  const isWide = matchMedia("(min-width: 800px)");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  let container: HTMLDivElement;
  let map = $state.raw<MapLibreMap | null>(null);
  let isArriving = $state(true);
  /** Where the reader was before opening a place. */
  let cameraBefore: Camera | null = null;

  /** Keep places inside the part of the map that the panel does not cover. */
  const padding = () => ({
    top: 60,
    right: 50,
    bottom: isWide.matches ? 60 : innerHeight * 0.45,
    left: isWide.matches ? 470 : 50,
  });

  const FAR_APART_DEGREES = 30;
  const TILE_SIZE = 512;

  /** Every place in view: the globe when they are far apart, a tilted city when they are close. */
  function overview(target: MapLibreMap): Camera {
    const bounds = new LngLatBounds();
    for (const place of places) bounds.extend([place.lng, place.lat]);
    const isFarApart =
      bounds.isEmpty() ||
      bounds.getEast() - bounds.getWest() > FAR_APART_DEGREES ||
      bounds.getNorth() - bounds.getSouth() > FAR_APART_DEGREES;
    const camera = isFarApart
      ? wholeGlobe()
      : target.cameraForBounds(bounds, { padding: padding(), maxZoom: 15 });
    return { ...camera, bearing: 0, pitch: (camera?.zoom ?? 0) > 9 ? 50 : 0 };
  }

  /** The globe turned to the most central place, as large as the free part of the screen. */
  function wholeGlobe(): Camera {
    const [lng, lat] = mostCentral(places) ?? [12, 42];
    const free = padding();
    const size = Math.min(
      container.clientWidth - free.left - free.right,
      container.clientHeight - free.top - free.bottom,
    );
    // At the same zoom MapLibre draws a larger globe away from the equator.
    const circumference = size * Math.PI * Math.cos((lat * Math.PI) / 180);
    return { center: [lng, lat], zoom: Math.log2(circumference / TILE_SIZE), padding: free };
  }

  function travel(target: MapLibreMap, camera: Camera, duration: number) {
    if (reducedMotion.matches) target.jumpTo(camera);
    else target.flyTo({ ...camera, duration });
  }

  onMount(() => {
    const instance = new MapLibreMap({
      container,
      style: MAP_STYLE,
      center: [-60, 20], // The world turns once towards the places when it appears.
      zoom: 1,
      maxPitch: 70,
      attributionControl: false,
    });
    instance.addControl(new AttributionControl({ compact: true }), "top-right");
    instance.addControl(new NavigationControl({ visualizePitch: true }), "top-right");
    instance.on("click", (event) => {
      // Beyond the date line the map repeats itself with longitudes over 180.
      const { lat, lng } = event.lngLat.wrap();
      if (picking) onpick({ lat, lng });
    });
    instance.once("load", () => {
      isArriving = false;
      if (!selectedId && !picking) travel(instance, overview(instance), 2500);
    });
    map = instance;
    return () => instance.remove();
  });

  $effect(() => {
    if (!map) return;
    const target = map;
    const markers = places.map((place) =>
      new Marker({ element: plate(place), anchor: "bottom", opacityWhenCovered: "0" })
        .setLngLat([place.lng, place.lat])
        .addTo(target),
    );
    return () => markers.forEach((marker) => marker.remove());
  });

  $effect(() => {
    void places; // New markers need the class again.
    for (const element of container.querySelectorAll<HTMLElement>(".plate[data-id]")) {
      element.classList.toggle("selected", element.dataset.id === selectedId);
    }
  });

  $effect(() => {
    if (!map || !draft) return;
    const element = document.createElement("div");
    element.className = "plate draft";
    element.append(dish("📍"));
    const marker = new Marker({ element, anchor: "bottom" })
      .setLngLat([draft.lng, draft.lat])
      .addTo(map);
    return () => marker.remove();
  });

  // Follows the selection only: reloading the places must not undo the reader's panning.
  $effect(() => {
    if (!map) return;
    const target = map;
    const selected = untrack(() => places).find((place) => place.id === selectedId);
    if (draft || picking) {
      // Seen from above, a tap lands exactly where it looks.
      const zoom = Math.max(target.getZoom(), draft ? 3 : 0);
      const center = draft ? ([draft.lng, draft.lat] as [number, number]) : target.getCenter();
      target.easeTo({
        center,
        zoom,
        pitch: 0,
        bearing: 0,
        padding: padding(),
        animate: !reducedMotion.matches,
      });
    } else if (selected) {
      cameraBefore ??= target.isMoving() ? null : currentCamera(target);
      const camera = {
        center: [selected.lng, selected.lat] as [number, number],
        zoom: 16,
        pitch: 60,
      };
      travel(target, { ...camera, bearing: -25, padding: padding() }, 2200);
    } else if (hadSelection) {
      travel(target, cameraBefore ?? untrack(() => overview(target)), 1600);
      cameraBefore = null;
    }
    hadSelection = Boolean(selected);
  });

  let hadSelection = false;
  const currentCamera = (target: MapLibreMap): Camera => ({
    center: target.getCenter(),
    zoom: target.getZoom(),
    pitch: target.getPitch(),
    bearing: target.getBearing(),
    padding: target.getPadding(),
  });

  /** A plate standing on a stick. The outer element belongs to MapLibre, which moves it. */
  function dish(food: string): HTMLSpanElement {
    const element = document.createElement("span");
    element.className = "dish-top";
    element.setAttribute("aria-hidden", "true");
    element.textContent = food;
    return element;
  }

  function plate(place: GuestPlace): HTMLButtonElement {
    const element = document.createElement("button");
    element.type = "button";
    element.className = "plate";
    if ("verdict" in place) element.dataset.verdict = String(place.verdict);
    element.classList.toggle("recent", place.visitedRecently);
    element.dataset.id = place.id;
    element.append(dish(foodFor(place.cuisine)));
    element.setAttribute("aria-label", place.name);
    element.title = place.name;
    element.addEventListener("click", () => onselect(place.id));
    return element;
  }
</script>

<div class={["map", { picking, arriving: isArriving }]} bind:this={container}></div>
