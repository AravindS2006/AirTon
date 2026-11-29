# AirTon research presentation - 2026-11-29

A 15-scene research presentation of the project, rebuilt from the
[28 November presentation](../presentation-2026-11-28/README.md) to keep only the
technical core: measurement physics, a live simulator, the proposed hardware and
firmware boundaries, the IOP estimation stack and its synthetic results, the
separate retinal research track, what evidence exists and the next gate.
Market, survey economics, timeline, cloud pathway and standards slides were left
out on purpose; they remain in the earlier deck and in the linked documents.

**State:** presentation of existing repository evidence. It adds no new
measurement, clinical, model or commercial claim. Each scene carries an evidence
chip (supplied, proposed, synthetic or research). Bench, clinical and released
evidence does not exist yet, and scene 13 says so.

## Open it

Open `index.html` in a current desktop browser. It is one self-contained file:
canvas graphics, no images, no other scripts. Geist and Geist Mono load from
Google Fonts when online; offline, system fonts are used. The page makes no
other network requests and stores nothing in the browser.

Keys: → or space next, ← back, O all scenes, N speaker notes, A autoplay,
F full screen, `.` blank screen, ? help. Tap the right of the screen to advance
and the left to go back. `#slide-N` in the address opens scene N. Scene 4 is
interactive.

## Scenes and sources

| # | Scene | Repository source |
|---|---|---|
| 1 | Title | [Specification](../../docs/product/specification.md), team attribution from the supplied deck |
| 2 | Problem and first product | [Specification](../../docs/product/specification.md), [July 2025 deck extract](../../research/sources/team-deck-extracted.txt) (concept survey), [home-monitoring config](../../config/home-monitoring.json) (schedule left null) |
| 3 | A puff flattens the cornea twice | [Synthetic simulator](../../src/airton/ml/acquisition.py) |
| 4 | Live simulator | [Simulator](../../src/airton/ml/acquisition.py), [features](../../src/airton/ml/features.py), [rules](../../src/airton/ml/quality.py), [rule limits](../../ml/configs/iop-estimator.json) |
| 5 | Hardware architecture | [Hardware](../../hardware/README.md), [specification](../../docs/product/specification.md), [design history](../../hardware/mechanical/design-history.md) |
| 6 | Firmware state machine | [Firmware plan](../../firmware/README.md), [state model](../../firmware/state_model.py) |
| 7-10 | Gating, model selection, corneal thickness, held-out results | [ADR-003](../../docs/decisions/003-ml-architecture.md), [synthetic model card](../../artifacts/examples/synthetic-iop-model-card.md), [synthetic metrics](../../artifacts/examples/synthetic-iop-metrics.json) |
| 11 | Runtime and provenance | [ADR-003](../../docs/decisions/003-ml-architecture.md), [bundle code](../../src/airton/ml/bundle.py) |
| 12 | Retinal research track | [ML workstream](../../ml/README.md), [LAG model card](../../artifacts/research/lag-efficientnet-b0-model-card.md) |
| 13 | What is real today | [Repository management](../../docs/project/repository-management.md), [status](../../docs/project/status.md) |
| 14 | Next gate | [Roadmap](../../docs/project/roadmap.md), [backlog](../../docs/project/backlog.md) |

## What is drawn and what is illustrative

- Scenes 3 and 4 run a JavaScript port of the synthetic simulator and the
  deterministic rules (the same port as the 28 November deck). The learned
  quality, domain and uncertainty gates and the estimators do not run in the page.
  The midpoint shown in scene 4 is labelled as an uncalibrated midpoint, not an
  estimate.
- Scene 7 counts are from the metrics file: 900 test acquisitions, 165 with an
  artifact, 607 accepted, 0 artifacts accepted, 17.4% of clean acquisitions
  rejected (128). Dot positions and the gate each dot passes through are
  illustrative.
- Scene 2's home pattern is illustrative and labelled so; the real schedule must
  come from a reviewed care plan.
- Scene 12's 183 optic-disc crops are drawn as an unstructured cloud; only the
  count and the AUROC of 0.59 come from the record.
- Every chart is drawn to scale. Scene 8's second chart uses a zoomed axis from
  1.90 mmHg and says so on the chart.

All ML figures for pressure estimation are synthetic engineering results. The
retinal figures are single-source, internal-test research results on academic-use
data that cannot go into the product.

The integrity hash for `index.html` is recorded in
[the reports manifest](../manifest.json). Keep this dated folder as it is; a
revised presentation belongs in a new dated folder.
