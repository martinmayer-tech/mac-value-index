---
title: "Discovery - 0000002-cross-platform-benchmarks"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000002-cross-platform-benchmarks

> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/0000001-device-model-contract-2026-12-26/` exists |
| Git pre-flight | Branch `claude/magical-davinci-nmrh8d`, reset to `origin/main` at `8f9ade6` after PR #16 merged |
| Skills inbox | empty |
| Track | full |

## Mode Findings

### Standard Iterative

- Current version: `0.2.0` in `product.yml`.
- Prior features: 0000001-device-model-contract, 2026-12-26, adds `deviceClass` and `os` to listings.
- Constraining ADRs: 0002 (additive fields with defaults), 0003 (manifests beside the code), 0004 (pack outside repo lint), 0005 and 0006 (`cheerio` advisories).
- Component map: `contracts` owns schemas. `backend` owns `data/` and `results/`.
- Baseline: 270 tests pass in a clean clone.
- Backlog: 0000009 (drop the `domutils` audit ignore). `cheerio` 1.2.0 is still the latest release.

## Benchmark sources checked on 2026-12-26

- Geekbench Browser: every chart and JSON page returns HTTP 403 behind a Cloudflare bot check. The north star forbids a bypass.
- Notebookcheck CPU pages, for example the Intel Core Ultra 7 155H page: HTTP 200. Each holds `Geekbench 6.x Single-Core` and `Multi-Core` blocks with min, average, and max.
- Notebookcheck GPU pages, for example the NVIDIA GeForce RTX 4060 Laptop GPU page: HTTP 200. Each holds `Geekbench 6.x GPU OpenCL` and `GPU Vulkan` blocks.
- The Apple M4 Pro 20-core GPU fixture holds both `GPU Metal` and `GPU OpenCL`. OpenCL is the one API that both Apple and PC GPU pages carry.
- CPU and GPU pages share the markup that `apps/backend/src/chips/notebookcheck.ts` already parses: `div.gpubench_div` headings and `form.gpusingle_sform` data blocks.
- Notebookcheck `robots.txt` disallows only `/nbcbattery/` and `/cdn-cgi/`.
- The CPU list page `Mobile-Processors-Benchmark-List.2436.0.html` links 1,135 processor pages, Apple chips included.
