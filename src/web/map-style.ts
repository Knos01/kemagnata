import type {
  ExpressionSpecification,
  LineLayerSpecification,
  StyleSpecification,
} from "maplibre-gl";

/** A toy world: flat bright colours, sugar-cube buildings, few labels. */
const LAND = "#c3e8a4";
const WOOD = "#93d17f";
const SAND = "#ffe3a1";
const ICE = "#ffffff";
const WATER = "#58a6f5";
const ROAD = "#ffffff";
const INK = "#14204a";
const BUILDINGS = ["#ffffff", "#ffd75e", "#ffb3c1", "#ffc49b"] as const;

const NAME: ExpressionSpecification = ["coalesce", ["get", "name:it"], ["get", "name"]];

function road(
  id: string,
  classes: string[],
  minzoom: number,
  width: [number, number],
): LineLayerSpecification {
  return {
    id,
    type: "line",
    source: "world",
    "source-layer": "transportation",
    minzoom,
    filter: ["match", ["get", "class"], classes, true, false],
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": ROAD,
      "line-width": [
        "interpolate",
        ["exponential", 1.6],
        ["zoom"],
        minzoom,
        width[0],
        18,
        width[1],
      ],
    },
  };
}

function label(
  id: string,
  classes: string[],
  zooms: [number, number],
  size: number,
): StyleSpecification["layers"][number] {
  return {
    id,
    type: "symbol",
    source: "world",
    "source-layer": "place",
    minzoom: zooms[0],
    maxzoom: zooms[1],
    filter: ["match", ["get", "class"], classes, true, false],
    layout: {
      "text-field": NAME,
      "text-font": ["Noto Sans Bold"],
      "text-size": size,
      "text-max-width": 7,
      "symbol-sort-key": ["coalesce", ["get", "rank"], 99],
    },
    paint: { "text-color": INK, "text-halo-color": "#ffffff", "text-halo-width": 1.5 },
  };
}

export const MAP_STYLE: StyleSpecification = {
  version: 8,
  // A globe from afar that flattens by itself when the reader gets close.
  projection: { type: "globe" },
  glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
  sources: { world: { type: "vector", url: "https://tiles.openfreemap.org/planet" } },
  light: { anchor: "viewport", color: "#ffffff", intensity: 0.35, position: [1.2, 210, 35] },
  layers: [
    { id: "land", type: "background", paint: { "background-color": LAND } },
    {
      id: "landcover",
      type: "fill",
      source: "world",
      "source-layer": "landcover",
      filter: ["match", ["get", "class"], ["wood", "sand", "ice"], true, false],
      paint: {
        "fill-color": ["match", ["get", "class"], "wood", WOOD, "sand", SAND, ICE],
        "fill-antialias": false,
      },
    },
    {
      id: "park",
      type: "fill",
      source: "world",
      "source-layer": "park",
      minzoom: 9,
      paint: { "fill-color": WOOD, "fill-antialias": false },
    },
    {
      id: "water",
      type: "fill",
      source: "world",
      "source-layer": "water",
      filter: ["!=", ["get", "brunnel"], "tunnel"],
      paint: { "fill-color": WATER },
    },
    {
      id: "river",
      type: "line",
      source: "world",
      "source-layer": "waterway",
      minzoom: 8,
      filter: ["!=", ["get", "brunnel"], "tunnel"],
      paint: { "line-color": WATER, "line-width": 2 },
    },
    road("street", ["minor", "service", "tertiary"], 13, [0.5, 14]),
    road("avenue", ["primary", "secondary", "trunk"], 9, [0.5, 22]),
    road("motorway", ["motorway"], 6, [0.5, 26]),
    {
      id: "border",
      type: "line",
      source: "world",
      "source-layer": "boundary",
      filter: ["all", ["==", ["get", "admin_level"], 2], ["!=", ["get", "maritime"], 1]],
      // Not dashed: dashes need a shader of their own, and the map stands still while it compiles.
      paint: { "line-color": "#ffffff", "line-width": 1 },
    },
    {
      id: "buildings",
      type: "fill-extrusion",
      source: "world",
      "source-layer": "building",
      minzoom: 14,
      filter: ["!", ["has", "hide_3d"]],
      paint: {
        // The identifier picks the colour, so it never changes. Its last digit is not varied.
        "fill-extrusion-color": [
          "match",
          ["%", ["floor", ["/", ["coalesce", ["id"], 0], 10]], 4],
          0,
          BUILDINGS[0],
          1,
          BUILDINGS[1],
          2,
          BUILDINGS[2],
          BUILDINGS[3],
        ],
        "fill-extrusion-height": [
          "interpolate",
          ["linear"],
          ["zoom"],
          14,
          0,
          15.5,
          ["coalesce", ["get", "render_height"], 5],
        ],
        "fill-extrusion-base": [
          "interpolate",
          ["linear"],
          ["zoom"],
          14,
          0,
          15.5,
          ["coalesce", ["get", "render_min_height"], 0],
        ],
      },
    },
    {
      id: "street-name",
      type: "symbol",
      source: "world",
      "source-layer": "transportation_name",
      minzoom: 15,
      layout: {
        "symbol-placement": "line",
        "text-field": NAME,
        "text-font": ["Noto Sans Regular"],
        "text-size": 12,
      },
      paint: { "text-color": INK, "text-halo-color": "#ffffff", "text-halo-width": 1.5 },
    },
    label("village", ["village", "suburb"], [12, 16], 13),
    label("town", ["town"], [9, 15], 14),
    label("city", ["city"], [4, 14], 15),
    label("country", ["country"], [1.5, 7], 14),
  ],
};
