---
title: "Domain Glossary - pc-listing-model"
summary: "Terms the PC listing model run introduces or relies on."
status: "active"
version: "0.1.0"
---
# Domain Glossary - pc-listing-model

**Feature:** 0000011-pc-listing-model

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Part id | The `id` of a CPU or GPU in `data/pc-parts.json` | `cpuId`, `gpuId` | contracts, backend |
| Hardware rule | A Mac listing names a chip, and any other class names a CPU and a GPU | none | contracts |
| GPU-only share | The GPU-and-bandwidth share computed from the GPU score alone | none | scoring, backend |
| Mixed snapshot | A snapshot that holds more than one device class | none | backend |
