import "./style.css";
import "@arcgis/core/assets/esri/themes/light/main.css";
import "@arcgis/map-components/components/arcgis-scene";
import "@arcgis/map-components/components/arcgis-zoom";

import Map from "@arcgis/core/Map.js";
import IntegratedMesh3DTilesLayer from "@arcgis/core/layers/IntegratedMesh3DTilesLayer.js";

const tilesetUrl = "https://servicios3d.idee.es/pnoa-ma/json/tileset.json";
const sceneElement = document.querySelector("arcgis-scene");
const statusElement = document.querySelector<HTMLElement>("#scene-status");
const statusMessage = document.querySelector<HTMLElement>("#status-message");

if (!sceneElement || !statusElement || !statusMessage) {
  throw new Error("The scene or its status elements are missing from the page.");
}

const scene = sceneElement;
const status = statusElement;
const message = statusMessage;

const pnoaLayer = new IntegratedMesh3DTilesLayer({
  title: "PNOA 3D Tiles",
  url: tilesetUrl,
});

const map = new Map({
  basemap: null,
  ground: null,
  layers: [pnoaLayer],
});

scene.map = map;

async function initializeScene(): Promise<void> {
  try {
    await pnoaLayer.load();
    if (pnoaLayer.loadStatus === "failed") {
      throw pnoaLayer.loadError ?? new Error("The PNOA tileset could not be loaded.");
    }

    await scene.viewOnReady();
    await scene.goTo(
      {
        center: [-5.9845, 37.3891],
        zoom: 13,
        heading: 0,
        tilt: 55,
      },
      { animate: false },
    );
    status.dataset.state = "ready";
    message.textContent = "PNOA 3D tiles are ready. Drag to pan; scroll or use +/− to zoom.";
  } catch (error) {
    console.error("Unable to load the PNOA 3D tiles.", error);
    status.dataset.state = "error";
    const detail =
      error instanceof Error
        ? error.message
        : typeof error === "object" && error !== null && "message" in error && typeof error.message === "string"
          ? error.message
          : null;
    message.textContent = detail
      ? `Unable to load PNOA 3D tiles: ${detail}`
      : "Unable to load PNOA 3D tiles. Check your connection and try again.";
  }
}

void initializeScene();
