import "@fontsource/lilita-one/latin.css";
import "@fontsource-variable/instrument-sans/standard.css";
import "maplibre-gl/dist/maplibre-gl.css";
import "./app.css";
import { mount } from "svelte";
import App from "./App.svelte";

mount(App, { target: document.getElementById("app")! });
