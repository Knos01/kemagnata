<script lang="ts">
  import {
    AttributionControl,
    LngLatBounds,
    Map as MapLibreMap,
    Marker,
    NavigationControl,
    setWorkerUrl,
  } from "maplibre-gl";
  import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
  import "maplibre-gl/dist/maplibre-gl.css";
  import { onMount, untrack } from "svelte";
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

  const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";
  const isWide = matchMedia("(min-width: 800px)");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  let container: HTMLDivElement;
  let map = $state.raw<MapLibreMap | null>(null);

  /** Keep places inside the part of the map that the panel does not cover. */
  const padding = () => ({
    top: 60,
    right: 50,
    bottom: isWide.matches ? 60 : innerHeight * 0.45,
    left: isWide.matches ? 470 : 50,
  });

  onMount(() => {
    const instance = new MapLibreMap({
      container,
      style: STYLE_URL,
      center: [12, 42],
      zoom: 1.6,
      attributionControl: false,
      dragRotate: false,
    });
    instance.addControl(new AttributionControl({ compact: true }), "top-right");
    instance.addControl(new NavigationControl({ showCompass: false }), "top-right");
    instance.on("click", (event) => {
      // Beyond the date line the map repeats itself with longitudes over 180.
      const { lat, lng } = event.lngLat.wrap();
      if (picking) onpick({ lat, lng });
    });
    if (places.length > 0) {
      const bounds = new LngLatBounds();
      for (const place of places) bounds.extend([place.lng, place.lat]);
      instance.fitBounds(bounds, { padding: padding(), maxZoom: 13, animate: false });
    }
    map = instance;
    return () => instance.remove();
  });

  $effect(() => {
    if (!map) return;
    const target = map;
    const markers = places.map((place) =>
      new Marker({ element: plate(place) }).setLngLat([place.lng, place.lat]).addTo(target),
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
    const marker = new Marker({ element }).setLngLat([draft.lng, draft.lat]).addTo(map);
    return () => marker.remove();
  });

  // Follows the selection only: reloading the places must not undo the reader's panning.
  $effect(() => {
    const target = draft ?? untrack(() => places).find((place) => place.id === selectedId);
    if (!map || !target) return;
    map.easeTo({
      center: [target.lng, target.lat],
      zoom: Math.max(map.getZoom(), draft ? 3 : 13),
      padding: padding(),
      animate: !reducedMotion.matches,
    });
  });

  function plate(place: GuestPlace): HTMLButtonElement {
    const element = document.createElement("button");
    element.type = "button";
    element.className = "plate";
    if ("verdict" in place) element.dataset.verdict = String(place.verdict);
    element.classList.toggle("recent", place.visitedRecently);
    element.dataset.id = place.id;
    element.setAttribute("aria-label", place.name);
    element.title = place.name;
    element.addEventListener("click", () => onselect(place.id));
    return element;
  }
</script>

<div class={["map", { picking }]} bind:this={container}></div>
