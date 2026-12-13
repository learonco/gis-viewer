# Viewshed Capability — Implementation Plan

**Status:** Implemented and browser-validated.

## Context and scope

- **Work target:** Add a feature to the existing `pnoa-viewer/` web app.
- **Delivery scope:** Prototype-level, single active viewshed.
- **Target platform:** Browser-based web app.
- **ArcGIS setup:** Keep the existing ArcGIS Maps SDK for JavaScript 5.2.1, map-components scene, and PNOA 3D Tiles layer. Do not add a portal item, ArcGIS-hosted service, API key, sign-in flow, or backend.
- **Workflow:** Let a user start interactive viewshed placement, edit the placed viewshed, cancel placement, and clear it before starting another. Multiple simultaneous viewsheds and user-configurable field-of-view/range controls are out of scope.
- **Important validation:** Confirm the viewshed renders and accounts for occlusion from the existing PNOA integrated mesh in the running browser app. The SDK documentation notes that 3D analysis results can vary with scene level of detail (LOD), so test at more than one zoom level.

## Implementation steps

1. **Add viewshed controls to the existing scene UI.** Add clearly labelled, keyboard-accessible controls in the scene frame for placing a viewshed, cancelling active placement, and clearing the current viewshed. Keep the existing scene, source attribution, status messaging, and navigation layout intact; adapt the controls for narrow screens.
2. **Connect the analysis to the current scene.** Import `ViewshedAnalysis` from `@arcgis/core/analysis/ViewshedAnalysis.js`. Create one analysis for the existing `arcgis-scene`, add it to the scene's analyses collection, and obtain its analysis view when the scene is ready.
3. **Implement interactive placement and editing.** Start placement through the analysis view's `place()` method. Enable interactivity for the resulting viewshed so the user can select and adjust it in the scene. Use an `AbortController` to cancel an in-progress placement cleanly.
4. **Implement clear-and-replace behavior.** Clear the current viewshed through the analysis API and allow the user to start a new placement. Do not retain or accumulate multiple viewsheds.
5. **Handle readiness and feedback.** Keep analysis controls unavailable until the scene is ready. Show concise placement prompts and status updates, and ensure cancellation and clearing return the controls to a usable state without affecting scene loading or navigation.
6. **Build and verify in the browser.** Run the existing production build/type check, then test the complete workflow in the app using the PNOA scene. Verify visible/occluded output against the mesh at different zoom levels and check the controls at desktop and mobile widths.

## Acceptance criteria

- [x] Existing Seville scene, PNOA layer, attribution, loading/error feedback, and pan/zoom behavior continue to work.
- [x] No sign-in, API key, new ArcGIS-hosted service, backend, or dependency is required.
- [x] A user can start placement in the scene and create one viewshed using the SDK's interactive workflow.
- [x] The viewshed visibly distinguishes visible and occluded areas in the scene, including occlusion by the PNOA mesh where the SDK supports it.
- [x] The user can select and edit the placed viewshed interactively.
- [x] The user can cancel an active placement without leaving the UI stuck in placement mode or creating an unintended viewshed.
- [x] Clearing removes the current viewshed, restores the ready-to-place controls, and allows a new viewshed to be created; a second viewshed does not accumulate alongside the first.
- [x] Controls have accessible labels and usable focus/keyboard behavior, remain legible on narrow screens, and communicate readiness and placement state.
- [x] `npm run build` in `pnoa-viewer/` passes, and browser validation confirms both the existing scene workflow and the viewshed workflow.

## Validation completed

- Production build and TypeScript check pass with `npm --prefix pnoa-viewer run build`.
- Browser checks confirmed that placement creates one valid viewshed, selecting its observer enables editing, cancellation removes an in-progress placement, and clearing removes the completed viewshed.
- Keyboard activation of placement and cancellation works. The scene loads with the existing PNOA content; zoom and drag navigation still change the view.
- The viewshed remains valid at a second zoom level and visibly renders in the PNOA scene. Its results can vary with scene LOD as documented by Esri.
- Desktop and narrow mobile layouts were visually checked. No browser console or page errors occurred during the tested workflow.

## Assumptions and limitations

- The viewshed is temporary and exists only for the current app session; saving it to a WebScene is not part of this prototype.
- The SDK's analysis result depends on displayed scene content and LOD. Browser validation must establish actual behavior with this PNOA 3D Tiles layer; do not claim a particular accuracy or resolution.
- The workflow uses SDK-supported placement defaults rather than adding range or field-of-view configuration UI.

## Official references

- [Introduction to analyses](https://developers.arcgis.com/javascript/latest/analyses/)
- [ViewshedAnalysis reference](https://developers.arcgis.com/javascript/latest/references/core/analysis/ViewshedAnalysis/)
- [ViewshedAnalysisView3D reference](https://developers.arcgis.com/javascript/latest/references/core/views/3d/analysis/ViewshedAnalysisView3D/)
- [Create and manage a viewshed analysis tutorial](https://developers.arcgis.com/javascript/latest/tutorials/create-and-manage-a-viewshed-analysis/)
