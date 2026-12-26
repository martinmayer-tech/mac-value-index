---
title: "Story Map - 0000010-opencl-gpu-metric"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000010-opencl-gpu-metric

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Hold the data | Validate `openCl` and `gpuBenchmark` fields | US-001, US-003 | REQ-001 |
| Collect | Read OpenCL from Notebookcheck Apple GPU pages | US-001 | REQ-002 |
| Rank | Score the GPU share on OpenCL | US-002 | REQ-003 |
| Report | Name OpenCL in `report.md` and `ranking.csv` | US-003 | REQ-003 |
| Read the site | Label and rescore by the snapshot's GPU API | US-002, US-003 | REQ-004 |

## Gaps

None.
