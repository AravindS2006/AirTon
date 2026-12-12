# AirTon pitch and 3D concept · 12 December 2026

This 13-slide pitch adapts the [November technical deck](../presentation-2026-11-28/README.md). The interactive viewer and slide illustrations describe a proposed product. The original report, historical drawings and evidence remain unchanged.

## Build and present

From this directory with Node 22 and Python 3, run

```sh
npm ci --ignore-scripts
npm run build
python -m http.server 8000 --directory dist
```

Open [the pitch](http://localhost:8000/presentation/) or [the model](http://localhost:8000/model/). The Pages workflow publishes only dist. The root redirects to the pitch. Assets, fonts and runtime dependencies are local to the build.

Use arrows or swipe to navigate, O for overview, N for notes and F for full screen. Slides 3, 7 and 8 have interactive examples. The slide number travels with the viewer link. In the WebGL viewer, drag to orbit, pinch or scroll to zoom, choose a camera preset or save a GLB. A static image remains available without WebGL.

## Evidence and visual provenance

- Slides 1–4 follow the [home monitoring specification](../../docs/product/specification.md) and its NEI reference. The week is illustrative.
- Slides 5–7 use [July team feedback](../../research/sources/team-deck-extracted.txt), [requirements](../../docs/product/requirements.md) and [optical feasibility](../../docs/hardware/optical-feasibility.md). The cornea animation illustrates the principle without modeling measured physics.
- Slides 8–9 read only the display fields from [synthetic examples](../../artifacts/examples/synthetic-measurements.json) at build time.
- Slides 10–13 draw on [history](../../docs/project/history.md), [status](../../docs/project/status.md), [business assumptions](../../docs/business/baseline.md) and [ADR-001](../../docs/decisions/001-measurement-first.md). The partner request is a proposed next step.
- The model in model/device.js is original Three.js geometry informed by the [dual-eye concept history](../../hardware/mechanical/design-history.md). The WebP assets are transparent renders of the viewer presets. The external styling, display, materials and relative proportions are illustrative. The GLB uses arbitrary scale and has no internal engineering or manufacturing specifications.
