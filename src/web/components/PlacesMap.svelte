<script lang="ts">
  import {
    AttributionControl,
    LngLat,
    LngLatBounds,
    Map as MapLibreMap,
    Marker,
    NavigationControl,
    setWorkerUrl,
    type VectorTileSource,
    type JumpToOptions,
  } from "maplibre-gl";
  import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
  import "maplibre-gl/dist/maplibre-gl.css";
  import { onMount, untrack } from "svelte";
  import { mostCentral } from "../central";
  import { flightDuration, LONGEST_FLIGHT } from "../flight";
  import { MAP_STYLE } from "../map-style";
  import { prefetchStreets } from "../prefetch";
  import { dish, Plates } from "../plates";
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
  let plates = $state.raw<Plates | null>(null);
  let isArriving = $state(true);
  let wasOnList = true;
  let hasOverview = false;
  /** Where the reader was before leaving the list; null when the camera was still travelling. */
  let cameraBefore: Camera | null = null;

  /** Keep places inside the part of the map that the panel does not cover. */
  const padding = () => ({
    top: 88, // Room for a plate and its name.
    right: 50,
    bottom: isWide.matches ? 60 : innerHeight * 0.45,
    left: isWide.matches ? 470 : 50,
  });

  const FAR_APART_DEGREES = 30;
  const TILE_SIZE = 512;
  const TAP_TOLERANCE_PIXELS = 5;
  const PATIENCE = 1200;
  /** Sharper than this is hardly visible, but a phone pays for every pixel. */
  const MAX_PIXEL_RATIO = 2;
  /** Twice MapLibre's own rate: from the globe to a street in about forty notches instead of ninety. */
  const WHEEL_ZOOM_RATE = 1 / 200;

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
      : target.cameraForBounds(bounds, {
          padding: padding(),
          absolutePadding: true, // Otherwise it adds to the padding the map already has.
          maxZoom: 15,
        });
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

  function showOverview(target: MapLibreMap, duration?: number) {
    hasOverview = true;
    travel(target, overview(target), duration);
  }

  function travel(target: MapLibreMap, camera: Camera, duration?: number) {
    if (reducedMotion.matches) {
      target.jumpTo(camera);
      return;
    }
    const start = target.getCenter();
    const end = LngLat.convert(camera.center ?? start);
    duration ??= flightDuration(
      { lat: start.lat, lng: start.lng, zoom: target.getZoom() },
      { lat: end.lat, lng: end.lng, zoom: camera.zoom ?? target.getZoom() },
    );
    container.style.setProperty("--flight", `${duration}ms`);
    target.flyTo({ ...camera, duration });
  }

  onMount(() => {
    const instance = new MapLibreMap({
      container,
      style: MAP_STYLE,
      center: [-60, 20], // The world turns once towards the places when it appears.
      zoom: 1,
      maxPitch: 70,
      // Without a value MapLibre follows the screen, also when the reader zooms the page.
      pixelRatio: devicePixelRatio > MAX_PIXEL_RATIO ? MAX_PIXEL_RATIO : undefined,
      fadeDuration: 150,
      // A push glides further than MapLibre's own 2500 lets it.
      dragPan: { deceleration: 1600, maxSpeed: 2000 },
      attributionControl: false,
    });
    instance.scrollZoom.setWheelZoomRate(WHEEL_ZOOM_RATE);
    instance.addControl(new AttributionControl({ compact: true }), "top-right");
    instance.addControl(new NavigationControl({ visualizePitch: true }), "top-right");
    instance.on("click", (event) => {
      // Beyond the date line the map repeats itself with longitudes over 180.
      const { lat, lng } = event.lngLat.wrap();
      // Beside the globe MapLibre answers with the nearest point of its edge.
      const isOnWorld = instance.project(event.lngLat).dist(event.point) < TAP_TOLERANCE_PIXELS;
      if (picking && isOnWorld) onpick({ lat, lng });
    });
    const arrive = () => {
      if (!isArriving) return;
      isArriving = false;
      if (wasOnList && !hasOverview) showOverview(instance, LONGEST_FLIGHT);
    };
    instance.once("load", arrive);
    // "load" waits for every tile: the places must not depend on a slow tile server.
    const patience = setTimeout(arrive, PATIENCE);
    plates = new Plates(instance, (id) => onselect(id));
    map = instance;
    return () => {
      clearTimeout(patience);
      instance.remove();
    };
  });

  $effect(() => plates?.show(places));
  $effect(() => plates?.select(selectedId));

  $effect(() => {
    if (!map || !draft) return;
    const element = document.createElement("div");
    element.className = "plate draft in-front";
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
    const isOnList = !selected && !draft && !picking;
    if (wasOnList && !isOnList) {
      cameraBefore = hasOverview && !target.isMoving() ? currentCamera(target) : null;
    }
    if (picking && !draft && !hasOverview) {
      target.jumpTo({ ...wholeGlobe(), pitch: 0, bearing: 0 }); // A tap would stop a flight.
    } else if (draft || picking) {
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
      prefetchStreets(selected, target.getSource<VectorTileSource>("world")?.tiles?.[0]);
      const camera = {
        center: [selected.lng, selected.lat] as [number, number],
        zoom: 16,
        pitch: 60,
      };
      travel(target, { ...camera, bearing: -25, padding: padding() });
    } else if (!wasOnList) {
      if (cameraBefore) travel(target, cameraBefore);
      else untrack(() => showOverview(target));
    }
    wasOnList = isOnList;
  });

  const currentCamera = (target: MapLibreMap): Camera => ({
    center: target.getCenter(),
    zoom: target.getZoom(),
    pitch: target.getPitch(),
    bearing: target.getBearing(),
    padding: target.getPadding(),
  });
</script>

<div class={["map", { picking, arriving: isArriving }]} bind:this={container}></div>
