# AirTon · Between visits

[Open the presentation](https://aravinds2006.github.io/AirTon/presentation/) or [explore the monitor](https://aravinds2006.github.io/AirTon/model/).

This 13-slide project pitch follows a fictional patient through a proposed doctor-led monitoring plan. It adapts the [November technical presentation](../presentation-2026-11-28/README.md). The original evidence and November deck remain intact. The first December pitch and model are available in Git at ddfe4ca.

## Present

Use arrows or swipe to change slides. Press O for overview, N for speaker notes, F for fullscreen and A for autoplay. Play walks through the schedule, device, callouts and fictional measurements in just under three minutes. On a touch device, swipe outside the model to advance.

Try **Cameras** and **Cutaway** in the viewer. Select the numbers or use **Next part**. Drag to orbit, pinch or scroll to zoom. **Exploded** separates the exterior, eye modules and cradle. Save GLB exports the displayed assembly and finish. Without WebGL, the same view buttons and callouts work on static renders.

## Build locally

With Node 22 and Python 3, run these commands from this directory.

```sh
npm ci --ignore-scripts
npm run build
python -m http.server 8000 --directory dist
```

Open [the local pitch](http://localhost:8000/presentation/) or [the local model](http://localhost:8000/model/). GitHub Pages publishes dist only. Assets, Three.js, DM Sans, Instrument Serif and their licenses are local to the build. The site never requests camera access.

## Design and evidence

- Slides 1–4 and 11 use the [home monitoring specification](../../docs/product/specification.md), its NEI reference, [project history](../../docs/project/history.md) and [cost planning](../../docs/business/cost-and-market.md). Meera and the schedule are fictional. Clinic lending is a business hypothesis.
- Slide 5 uses the [July team's survey summary](../../research/sources/team-deck-extracted.txt). A rehearsal is a proposed response to that feedback.
- Slides 6–7 and the 3D viewer draw on the [historical drawings](../../hardware/mechanical/design-history.md), [hardware plan](../../hardware/README.md), [subsystem categories](../../hardware/bom-planning.md) and [optical feasibility questions](../../docs/hardware/optical-feasibility.md). The July deck discusses mini-cameras. The two eye-facing assemblies illustrate one candidate sensing approach. Their placement, styling, camera boards, tubing, dial, display, cradle, power module and circuit geometry are artistic proposals. The GLB uses arbitrary scale. No actual wiring, air path, tolerances, component selection or safety limits can be inferred from it. Physical verification remains open.
- Slide 8 uses two normalized, synthetic waveforms from [the simulator](../../src/airton/ml/acquisition.py). To reproduce trace.json from this folder with the project's ML dependencies installed, set PYTHONPATH to ../../src and run the snippet below.
- Slide 9 displays the left-eye subset of [12 fictional records](../../artifacts/examples/synthetic-measurements.json). Slide 10 reports the separate [synthetic model card](../../artifacts/examples/synthetic-iop-model-card.md) acceptance rates. These measure yield on simulated devices, never clinical accuracy.
- Slides 12–13 draw on [ADR-001](../../docs/decisions/001-measurement-first.md) and the [roadmap](../../docs/project/roadmap.md). The collaboration request and work window are proposals.
- The hero, side, front, rear, inside and layers WebPs are transparent renders of the shared Three.js model. The iris, morning and clinic photographs are AI-generated illustrations. The home visualization was generated with the hero render as a reference. No photo depicts an actual patient, clinical deployment or verified physical prototype.

```python
import json
from pathlib import Path
import numpy as np
from airton.ml.acquisition import make_devices, Physiology, render_acquisition

rng = np.random.default_rng(42)
device = make_devices(rng)[0]
pressure, optical, _ = render_acquisition(device, Physiology(16, 545, 1.5, 6), rng)
traces = [np.round(v / v.max(), 4).tolist() for v in (pressure, optical)]
Path("trace.json").write_text(json.dumps(traces))
```
