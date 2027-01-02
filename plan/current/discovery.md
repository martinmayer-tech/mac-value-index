# Discovery - 0000008-profiles-and-methodology

## Findings

- 3 profiles ship: secondary-dev-llm (default), cpu-heavy, and memory-heavy. The backend scores every YAML file in `profiles/`.
- Each profile scores within its own pool, so a new profile leaves the other profiles' results unchanged.
- The CI determinism check re-scores the latest snapshot and fails on any diff in `results/`. A new profile needs the latest results re-scored and committed.
- `data/pc-parts.json` holds no VRAM figure. A discrete-GPU profile that counts VRAM needs vendor VRAM data and PC listings. Neither exists yet.
- The methodology intro and the home page description name "Apple silicon Mac" as the only subject.
- The methodology page does not explain how a PC compares with a Mac: the GPU API, the bandwidth share, or the 20-listing class bar.

## Decisions

- Ship a homelab profile now. It ranks Macs today and PCs once a class meets the bar.
- Move the discrete-GPU LLM profile to row 0000018, after the first PC source (ADR-0021).
- Add a "Comparing Macs and PCs" section to the methodology page. Reword the intro and home description so neither claims Macs alone.
