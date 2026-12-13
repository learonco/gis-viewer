# Seville PNOA 3D Tiles Viewer — Plan

**Status:** Implemented and browser-validated as a prototype.

## Agreed specification

- **Work target:** New web application in the current `gis-viewer` workspace. The app is in `seville-pnoa-viewer/`; this plan and the README are at the workspace root.
- **Delivery scope:** Lightweight prototype.
- **Target platform and audience:** Browser-based web app for anonymous use. No ArcGIS sign-in.
- **ArcGIS product context:** Use the ArcGIS Maps SDK for JavaScript, but do not depend on ArcGIS Online, ArcGIS Enterprise, or ArcGIS Location Platform content or services for the initial prototype.
- **Scene:** Create a new 3D scene in the app; do not load an existing web scene or portal item.
- **Data:** Consume the PNOA 3D Tiles tileset directly from `https://servicios3d.idee.es/pnoa-ma/json/tileset.json` in the browser. Do not add a proxy or application backend.
- **Initial viewpoint:** Center on Seville, Spain (approximately longitude `-5.9845`, latitude `37.3891`). The source tileset index includes a Seville tile group (`AND_2025_41091_SEV`); set camera height, heading, and tilt during implementation to frame the available data clearly.
- **Interaction:** Support ordinary 3D scene navigation, including pan and zoom, using the SDK's built-in navigation behavior.
- **Authentication:** No user sign-in, ArcGIS API key, or app credential in the prototype. Avoid ArcGIS-hosted basemap and elevation services so they do not introduce a separate authentication requirement.

## Implementation recommendation

Build a small, package-managed TypeScript single-page app, using a current stable ArcGIS Maps SDK for JavaScript version and an official starter suitable for the SDK's map components. Use the `arcgis-scene` component to display a newly constructed `Map`, and add an `IntegratedMesh3DTilesLayer` for the supplied tileset URL. Start without an ArcGIS basemap or elevation service.

This is a recommended starting stack, not a separately specified framework preference. The official SDK reference documents `IntegratedMesh3DTilesLayer` for 3D Tiles and identifies the root `tileset.json` URL as the layer source. The SDK's scene guide documents creating a scene from a new `Map` rather than loading a web-scene item.

## Implementation steps

1. Scaffold a minimal package-managed TypeScript app with the official ArcGIS app tooling/template; add only the SDK packages needed for the scene component and 3D Tiles layer. **Done.**
2. Create a responsive, full-viewport scene layout with a small title/source attribution area and visible loading/error feedback. **Done.**
3. Construct a new map/scene without ArcGIS-hosted basemap or elevation dependencies. Create the integrated-mesh 3D Tiles layer from the agreed URL and add it to the scene. **Done.**
4. Set an initial Seville camera viewpoint and tune its height, heading, and tilt against the actual rendered tiles. **Done.**
5. Confirm the SDK's built-in navigation supports the expected pan and zoom gestures; add no custom navigation controls unless testing shows they are needed. **Done in browser.**
6. Verify browser-direct requests to the tileset and its referenced content, including cross-origin access, and confirm the Seville viewpoint intersects available data. **Done in browser.**
7. Check attribution and usage terms for the PNOA service and display source attribution. **Source label added; terms still require confirmation before distribution.**
8. Test the prototype's load, navigation, responsive layout, and service-failure behavior. **Done in browser.**

## Acceptance criteria

- [x] The app opens in a browser without an ArcGIS sign-in flow or an API key.
- [x] The SDK creates the scene at runtime; no saved web scene, portal item, or Scene Viewer-authored scene is loaded.
- [x] The browser requests the specified tileset directly from `servicios3d.idee.es`; no app proxy or backend relays the service requests.
- [x] The PNOA 3D Tiles layer loads and renders data covering the initial Seville viewpoint.
- [x] Seville is the initial center, with a useful 3D camera view of the available data.
- [x] A user can pan and zoom using supported scene navigation interactions.
- [x] No ArcGIS basemap/elevation service or credential is required for the initial experience.
- [ ] Confirm any required formal PNOA attribution and usage terms before publishing; the prototype currently shows a PNOA/IDEE source label.
- [x] Load failures are communicated rather than leaving an unexplained blank scene.

## Verification notes and risks

- **Endpoint check (2026-12-12):** The tileset root and referenced child `tileset.json` files returned HTTP 200 and `Access-Control-Allow-Origin: *` when checked with a browser-origin header. The root index lists a Seville tile group (`AND_2025_41091_SEV`); a check of its child tileset also returned HTTP 200. This supports direct cross-origin access but does not prove every referenced tile resource will remain available or CORS-enabled.
- The tileset identifies itself as 3D Tiles version 1.1. The SDK documents support for 3D Tiles via `IntegratedMesh3DTilesLayer`; actual texture/asset compatibility and rendering must still be confirmed in the browser.
- The source index did not show Madrid coverage. The user approved using a covered area instead, so the prototype starts over Seville. Browser validation confirmed that the Seville mesh renders at the initial view.
- Omitting a basemap keeps the no-ArcGIS-auth scope clear but provides less geographic context. Adding a basemap later would require a separately agreed source and access model.
- Confirm PNOA attribution and usage terms before publishing or distributing the prototype.

## Official references

- [IntegratedMesh3DTilesLayer reference](https://developers.arcgis.com/javascript/latest/references/core/layers/IntegratedMesh3DTilesLayer/)
- [Introduction to scenes (3D)](https://developers.arcgis.com/javascript/latest/scenes-3d/)
- [SceneView reference](https://developers.arcgis.com/javascript/latest/references/core/views/SceneView/)
- [CORS with the SDK](https://developers.arcgis.com/javascript/latest/cors/)
