# Seville in 3D

A lightweight browser mapping prototype built with the ArcGIS Maps SDK for JavaScript. It creates a new 3D scene at runtime and displays Spain's public PNOA 3D Tiles service, starting over Seville.

The scene uses the service root tileset directly:

`https://servicios3d.idee.es/pnoa-ma/json/tileset.json`

The service index does not show coverage for Madrid. The initial view was therefore moved to Seville, which is listed in the tileset index, so the prototype opens over an area intended to contain source data.

## Requirements

- Node.js 22.12 or later
- npm
- A modern browser with WebGL support
- Internet access to the app's development dependencies and PNOA tileset

No ArcGIS account, API key, or sign-in is required. The app does not load an ArcGIS-hosted basemap or elevation service. It requests the PNOA tileset directly from the browser; requests for tiles and child tilesets go to the source service.

## Setup

From the repository root:

```powershell
cd seville-pnoa-viewer
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

To create and preview a production build:

```powershell
npm run build
npm run preview
```

## Using the app

- Drag in the scene to pan; right-click and drag to rotate the 3D view.
- Scroll the mouse wheel or use the on-map **+ / −** controls to zoom.
- On touch devices, use the scene's standard touch gestures.
- Use **View source** or the footer link to inspect the data provider's service.

The layer status is shown in the lower-left of the scene. If the tileset cannot be loaded, the app displays an error there and logs the underlying SDK error to the browser console.

## Implementation overview

- `seville-pnoa-viewer/src/main.ts` creates a `Map`, adds an `IntegratedMesh3DTilesLayer` configured with the public tileset URL, assigns the map to the `arcgis-scene` component, and navigates to the initial Seville camera viewpoint.
- `seville-pnoa-viewer/src/style.css` provides the responsive page layout and scene status presentation.
- `seville-pnoa-viewer/index.html` contains the scene component, zoom control, source link, and basic attribution.

The ArcGIS basemap and ground are explicitly omitted, avoiding ArcGIS-hosted services and their separate access requirements. Navigation is provided by the SDK's scene view and zoom component.

## Data notes

The PNOA tileset index includes an entry named `AND_2025_41091_SEV` for Seville. Coverage and service availability are controlled by the external provider and are not bundled with this app. Attribution and terms should be confirmed with the data provider before public or production deployment.

## References

- [ArcGIS Maps SDK for JavaScript](https://developers.arcgis.com/javascript/latest/)
- [IntegratedMesh3DTilesLayer](https://developers.arcgis.com/javascript/latest/references/core/layers/IntegratedMesh3DTilesLayer/)
- [Introduction to scenes (3D)](https://developers.arcgis.com/javascript/latest/scenes-3d/)
- [PNOA 3D Tiles service](https://servicios3d.idee.es/pnoa-ma/json/tileset.json)
