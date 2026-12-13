import "./style.css";
import "@arcgis/core/assets/esri/themes/light/main.css";
import "@arcgis/map-components/components/arcgis-scene";
import "@arcgis/map-components/components/arcgis-zoom";

import Map from "@arcgis/core/Map.js";
import ViewshedAnalysis from "@arcgis/core/analysis/ViewshedAnalysis.js";
import IntegratedMesh3DTilesLayer from "@arcgis/core/layers/IntegratedMesh3DTilesLayer.js";

const tilesetUrl = "https://servicios3d.idee.es/pnoa-ma/json/tileset.json";
const sceneElement = document.querySelector("arcgis-scene");
const statusElement = document.querySelector<HTMLElement>("#scene-status");
const statusMessage = document.querySelector<HTMLElement>("#status-message");
const placeViewshedButton = document.querySelector<HTMLButtonElement>("#place-viewshed");
const cancelViewshedButton = document.querySelector<HTMLButtonElement>("#cancel-viewshed");
const clearViewshedButton = document.querySelector<HTMLButtonElement>("#clear-viewshed");
const viewshedStatus = document.querySelector<HTMLElement>("#viewshed-status");

if (
  !sceneElement ||
  !statusElement ||
  !statusMessage ||
  !placeViewshedButton ||
  !cancelViewshedButton ||
  !clearViewshedButton ||
  !viewshedStatus
) {
  throw new Error("The scene, status, or viewshed controls are missing from the page.");
}

const scene = sceneElement;
const status = statusElement;
const message = statusMessage;
const placeButton = placeViewshedButton;
const cancelButton = cancelViewshedButton;
const clearButton = clearViewshedButton;
const viewshedMessage = viewshedStatus;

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

function isAbortError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "name" in error && error.name === "AbortError";
}

async function initializeViewshed(): Promise<void> {
  try {
    const analysis = new ViewshedAnalysis();
    scene.analyses.add(analysis);
    const analysisView = await scene.whenAnalysisView(analysis);
    analysisView.interactive = true;

    let placementController: AbortController | null = null;

    const updateControls = (): void => {
      const placing = placementController !== null;
      const hasViewshed = analysis.viewsheds.length > 0;

      placeButton.disabled = placing || hasViewshed;
      cancelButton.hidden = !placing;
      cancelButton.disabled = !placing;
      clearButton.disabled = placing || !hasViewshed;
    };

    placeButton.addEventListener("click", () => {
      if (placementController || analysis.viewsheds.length > 0) {
        viewshedMessage.textContent = "Clear the current viewshed before placing another.";
        return;
      }

      const controller = new AbortController();
      placementController = controller;
      viewshedMessage.textContent =
        "Place the observer, then set the viewing direction and range. Press Esc to finish.";
      updateControls();

      void (async () => {
        try {
          await analysisView.place({ signal: controller.signal });
          viewshedMessage.textContent =
            analysis.viewsheds.length > 0
              ? "Viewshed placed. Select its observer to edit it."
              : "No viewshed created. Place a viewshed to begin again.";
        } catch (error) {
          analysis.clear();

          if (isAbortError(error)) {
            viewshedMessage.textContent = "Placement cancelled. Place a viewshed to begin again.";
          } else {
            console.error("Unable to place the viewshed.", error);
            viewshedMessage.textContent = "Viewshed placement failed. Try again.";
          }
        } finally {
          if (placementController === controller) {
            placementController = null;
          }
          updateControls();
        }
      })();
    });

    cancelButton.addEventListener("click", () => {
      if (placementController) {
        viewshedMessage.textContent = "Cancelling viewshed placement…";
        placementController.abort();
      }
    });

    clearButton.addEventListener("click", () => {
      analysis.clear();
      viewshedMessage.textContent = "Viewshed cleared. Place another when ready.";
      updateControls();
    });

    placeButton.disabled = false;
    viewshedMessage.textContent = "Place a viewshed to see visible and occluded areas.";
    updateControls();
  } catch (error) {
    console.error("Unable to initialize the viewshed analysis.", error);
    viewshedMessage.textContent = "Viewshed analysis is unavailable.";
  }
}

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
    await initializeViewshed();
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
