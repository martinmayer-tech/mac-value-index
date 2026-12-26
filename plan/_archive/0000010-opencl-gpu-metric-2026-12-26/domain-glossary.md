---
title: "Domain Glossary - opencl-gpu-metric"
summary: "Terms the OpenCL run introduces or relies on."
status: "active"
version: "0.1.0"
---
# Domain Glossary - opencl-gpu-metric

**Feature:** 0000010-opencl-gpu-metric

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| GPU API | The Geekbench 6 GPU test that feeds the GPU share: Metal or OpenCL | GPU benchmark | contracts, backend, web |
| OpenCL score | The Geekbench 6 `GPU OpenCL` average from Notebookcheck | none | contracts, backend, web |
| GPU share | The GPU part of the "GPU and bandwidth" metric, set by `gpuAndBandwidthSplit.metal` | none | contracts, scoring |
| `gpuBenchmark` | The results field that names the snapshot's GPU API | none | contracts, web |
