---
title: "North Star"
status: "active"
speed: "standard"
---
# North Star

> The human writes this file. A few loose lines are enough. The agent plans, builds, and merges features towards it without a human gate. The agent stops only for a real risk or a north-star conflict.

## Goal

Expand the value index beyond Apple silicon Macs. The index answers a wider question with evidence: "Which computer gives the most development capability per £ in the UK right now, new or refurbished?"

At the end, the product does the following:

- **Device classes.** The index ranks four classes side by side: Macs, Windows and Linux laptops, desktop and mini PCs, and servers (tower and rack, new and refurbished).
- **One device model.** A platform-neutral schema in `packages/contracts` describes every listing. It covers CPU, GPU (integrated or discrete), RAM, storage, form factor, and operating system. Macs migrate to it with no change to their published scores.
- **Comparable benchmarks.** Every CPU and GPU in the index carries a score from one cross-platform benchmark family. Geekbench 6 CPU covers every class. GPU compute uses a single API across all classes, so Mac and PC GPU scores compare like for like.
- **Server-relevant metrics.** Server listings also carry core and thread count, ECC support, memory channels, and maximum RAM. Profiles can weight these metrics.
- **Profiles per use case.** The existing profiles still work. New profiles cover a homelab or build server, and a local-LLM box with a discrete GPU, where VRAM counts as model headroom.
- **UK sources.** Each new class has at least two vetted UK price sources read from machine-readable data, recorded in `docs/source-proposal.md`.
- **Commercial parity.** The index matches the core features of commercial price trackers (ADR-0016). These are fresh weekly data, price history, compare, a page per configuration, and a static price-drop feed.
- **Site.** The site lets the reader filter by device class and operating system. It explains how the index compares scores across platforms and where the comparison is weak. The site name and copy no longer say "Mac only".

## Limits

- **Architecture principles stay.** The backend does all research and calculation. The site stays static, with no runtime network calls and no client JavaScript outside the existing island.
- **No unvetted sources.** Read prices only from machine-readable data that the site's terms allow. Respect `robots.txt`. Use no scraping that bypasses a bot check, login, or paywall.
- **Network allowlist.** Use only hosts that the environment allows. If the environment blocks a needed source host, record it in the source proposal and pick another source.
- **No published figure without a source.** Every price and benchmark links to a source URL and a retrieval date. Never invent or estimate a benchmark score. A listing without a score stays out of the ranking with the reason shown.
- **No break to Mac results.** The same Mac snapshot and profiles still produce byte-identical Mac scores, unless an ADR records the change and its reason.
- **No new paid services.** Add no paid API, hosting, or data feed.
- **Stack stays.** Keep TypeScript, Node.js, pnpm, Astro, zod, and GitHub Pages. Add no new framework.
- **Scope.** Exclude phones, tablets, Chromebooks, consoles, and cloud instances.

## Quality bar

Pack defaults, plus the following for each feature:

- `pnpm ci:local` passes, including coverage thresholds, the determinism check, and the site checks (links, HTML, axe, Lighthouse).
- Every new schema field has zod validation and a test with a fixture.
- Every new source adapter has a recorded-response test and an entry in `docs/source-proposal.md`.
- Each new class needs at least 20 scored listings in a real snapshot before the site shows it.
- The system overview, backend, and frontend specs in `docs/` and the README match what ships.
- Each cross-platform scoring choice, such as the GPU benchmark API, has an ADR with the options weighed.

## Status

`status` in the front matter takes `active` or `achieved`. The agent sets `achieved` when the roadmap holds no planned feature. Set it back to `active`, and extend the goal, to restart the loop.

`speed` takes `standard` or `fast`. A missing or unknown value counts as `standard`.
