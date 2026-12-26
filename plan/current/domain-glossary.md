---
title: "Domain Glossary - cross-platform-benchmarks"
summary: "Terms the benchmarks run introduces or relies on."
status: "active"
version: "0.1.0"
---
# Domain Glossary - cross-platform-benchmarks

**Feature:** 0000002-cross-platform-benchmarks

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| PC part | A CPU or a GPU that a PC listing can name, with its benchmark scores | part | contracts, backend |
| Parts table | `data/pc-parts.json`, every PC part with its Geekbench 6 scores | pc-parts | contracts, backend |
| Wanted list | `data/pc-parts-wanted.yaml`, the Notebookcheck pages to read | none | backend |
| OpenCL score | The Geekbench 6 GPU OpenCL average from Notebookcheck | GPU compute score | contracts, backend |
| Chip variant | An Apple silicon chip in `data/chips.json` | chip | contracts, backend |
