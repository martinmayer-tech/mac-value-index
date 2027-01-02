# mac-value-index

Which Apple silicon Mac gives the most development capability per £ in the
UK right now, new or refurbished?

A Node.js pipeline researches UK prices and benchmarks, calculates the
rankings and commits the results. A static Astro site presents them on
GitHub Pages: <https://martinmayer-tech.github.io/mac-value-index/>

The full specification is in [`docs/`](docs/):
[system overview](docs/mac-value-index-system-overview.md),
[backend](docs/mac-value-index-backend.md) and
[frontend](docs/mac-value-index-frontend.md).

## How it fits together

```mermaid
flowchart TD
    A[Weekly schedule or manual run] --> B[Backend: collect]
    B --> C[data/listings/YYYY-MM-DD.json]
    C --> D[Backend: score and report]
    E[data/chips.json] --> D
    J[data/pc-parts.json] --> D
    F[profiles/*.yaml] --> D
    D --> G[results/YYYY-MM-DD/]
    G --> H[Pull request with change summary]
    H -->|Human review and merge| I[main]
    I --> J[CI] --> K[Deploy: Astro build to GitHub Pages]
```

- The backend does all research and all calculation.
- The frontend is a static view of `results/`. It has no price data of its
  own and makes no network requests at runtime. Published rankings are
  always the backend's; the one exception is "My own weighting" on Find a
  Mac, which re-ranks in the browser with the backend's own scoring code
  from `packages/scoring`.
- The contract between them is `packages/contracts`: zod schemas for every
  data file. Neither app imports the other.

## Repository layout

| Path                 | What it is                                         | Written by |
| -------------------- | -------------------------------------------------- | ---------- |
| `apps/backend`       | Research and calculation pipeline (CLI)            | humans     |
| `apps/web`           | Astro static site                                  | humans     |
| `packages/contracts` | zod schemas and inferred types for every data file | humans     |
| `packages/scoring`   | Pure scoring functions shared by backend and web   | humans     |
| `packages/config`    | Shared TypeScript, ESLint and Prettier config      | humans     |
| `data/`              | `chips.json` and one listing snapshot per run      | backend    |
| `profiles/`          | Scoring weight profiles (YAML)                     | humans     |
| `results/`           | Pre-calculated rankings, report and CSV per run    | backend    |

## Getting started

Requires the Node.js version in `.nvmrc` and pnpm (version pinned in
`package.json`).

```bash
pnpm install
```

```bash
pnpm check
```

`pnpm check` runs lint, the format check, type-checking and the unit tests
with coverage thresholds.

To run everything CI runs, in the same order and from a clean tree:

```bash
pnpm ci:local
```

```bash
pnpm ci:local --fast
```

`--fast` skips Lighthouse and the Playwright suite. The first time, install
the Playwright browser with
`pnpm --filter web exec playwright install chromium`. The dependency review
and conventional-commit checks on pull requests are the only CI steps that
do not run locally; the commit hook covers commit messages.

A pre-push hook runs `pnpm ci:local --fast` before every push.

### Backend

```bash
pnpm backend run
```

| Command                                  | Reads                                                | Writes                                          |
| ---------------------------------------- | ---------------------------------------------------- | ----------------------------------------------- |
| `pnpm backend collect [--source <id>]`   | live sources                                         | `data/listings/YYYY-MM-DD.json`, `.cache/`      |
| `pnpm backend validate`                  | `data/`, `profiles/`, `results/`                     | nothing (exit code)                             |
| `pnpm backend score [--snapshot <date>]` | snapshot, `chips.json`, `pc-parts.json`, `profiles/` | `results/<date>/results.json`, `index.json`     |
| `pnpm backend report [--snapshot <d>]`   | `results.json`                                       | `report.md`, `ranking.csv`                      |
| `pnpm backend diff <from> <to>`          | two snapshots and results                            | change summary on stdout (or `--output <file>`) |
| `pnpm backend run`                       | everything                                           | all of the above, in order                      |
| `pnpm backend chips`                     | EveryMac, Notebookcheck                              | `data/chips.json`, `data/metal-scores.yaml`     |
| `pnpm backend parts`                     | `data/pc-parts-wanted.yaml`, Notebookcheck           | `data/pc-parts.json`                            |

Exit codes: 0 success, 1 error, 2 validation failure, 3 anomaly guard
failure (outputs are still written). A listing whose chip is not in
`data/chips.json` is left out and also exits 3, so the research pull request
is still opened, labelled `needs-attention`. See
[`apps/backend/README.md`](apps/backend/README.md) for adding a source
adapter or a profile.

### Frontend

```bash
pnpm build
```

```bash
pnpm --filter web preview
```

The site is served under `/mac-value-index/`, as on GitHub Pages.

Site checks, run against the built site:

```bash
pnpm --filter web check:links
```

```bash
pnpm --filter web check:html
```

```bash
pnpm --filter web check:lighthouse
```

End-to-end tests run against a build of the test fixture:

```bash
MVI_RESULTS_DIR=test/fixtures/site/results pnpm --filter web build
```

```bash
pnpm test:e2e
```

## Data status: read before relying on the ranking

- **Prices** come from four sources, each read from machine-readable data
  and linked from every listing: the Apple UK store (new and Certified
  Refurbished), Hoxton Macs and MacFinder. How each was vetted, and why
  Back Market, musicMagpie, Amazon, eBay and others are not collected, is
  in [`docs/source-proposal.md`](docs/source-proposal.md).
- **CPU benchmarks** are Geekbench 6 averages from EveryMac, one source for
  every chip. **GPU scores** are Notebookcheck's Geekbench 6 OpenCL averages
  for each GPU variant, the one GPU API that Macs and PCs share (ADR-0010).
  Rebuild both with `pnpm backend chips`. Results before 0.4.0 used Metal.
- **Some chips have no OpenCL score** because Notebookcheck has not published
  one (for example the M1, M2 and M3 Ultra). Listings with those chips are
  left out of rankings that weight the GPU, with the reason shown.
- **PC listings** name a CPU and a GPU from `data/pc-parts.json` (ADR-0013).
  They rank beside Macs on one scale. A PC's GPU share uses OpenCL alone,
  because no vetted source states its memory bandwidth (ADR-0012). No
  source collects PC listings yet.
- **The site shows a new device class** only once 20 of its listings rank
  under the default profile (ADR-0015). Until then a note names the class,
  and the downloadable report still lists it. The find page filters by
  device class and OS when a snapshot holds more than one.

## Engineering standards

TypeScript follows the Google TypeScript Style Guide, with the strict
compiler options listed in the system overview in
`packages/config/tsconfig.base.json`.

Deviations, recorded as the specification asks:

- **gts is not a dependency.** gts 7 pins ESLint 9, which is no longer
  supported, and the eslint-plugin-astro release for Astro 7 needs ESLint 10. The gts lint rules and its Prettier settings are applied by hand in
  `packages/config/eslint.js` and `packages/config/prettier.js`.
- **eslint-plugin-jsx-a11y** declares a peer range that stops at ESLint 9.
  It runs correctly on ESLint 10; pnpm prints a peer warning.
- **TypeScript 6**, not 7: typescript-eslint and `astro check` do not yet
  support TypeScript 7.
- **Theme toggle without JavaScript.** The site must have zero client
  JavaScript outside the Find a Mac island, so the manual theme toggle is
  CSS-only. It follows the system setting by default; a manual choice
  applies to the current page and is not remembered between pages.
- **Value score scale.** The value score is the capability score (zero to 100) per £1,000, so the numbers are readable. The ranking order is the
  same as capability divided by price.
- **Find a Mac** ([initiative](docs/initiatives/find-a-mac.md)). The
  frontend specification puts the ranking island on the home page and keeps
  all scoring out of the frontend. The island now lives on its own page,
  `/find/`, and the home page has a quick search that works without
  JavaScript. The frontend imports `@mvi/scoring` for one feature only:
  re-ranking with the reader's own weights. Those ranks are labelled as
  calculated in the browser; published rankings and reports are unchanged.
- **Offers for this configuration** (ADR-0027). Each listing page lists every
  ranked offer for the same configuration, cheapest first.
- **Market trend** (ADR-0026). `/market/` charts a like-for-like price index
  per form factor across snapshots, with every figure in a table.
- **Watchlist** (ADR-0025). The find island keeps watched listings in the
  browser, with a Watched only filter and a count of watched price drops.
- **Saving against new** (ADR-0023). A refurbished listing shows its
  saving against the same configuration new, where a reference exists.
- **Profiles** (ADR-0021). Four profiles rank each snapshot, including a
  homelab profile for an always-on container and VM host.
- **Price drop feed** (ADR-0020). `/feed.xml` (Atom) and
  `/price-drops.json` list each price drop and each new top 10 pick per
  profile since the previous snapshot.
- **Listing pages** (ADR-0019). Each ranked listing has a page at
  `/listing/{id}/` with its price chart, price table, scores per profile,
  and benchmarks.
- **Compare** (ADR-0018). The find island sets up to 4 listings side by
  side and keeps the set in the URL.
- **Price history** (ADR-0017). The site build links each listing id
  across the committed snapshots. It shows the change since the previous
  snapshot and the lowest price seen. The results contract does not change.
- **Node.js 22** is pinned because it is the LTS line this was built and
  tested on. Astro 7 needs 22.23.4 or later.

Other conventions: British English, dates as YYYY-MM-DD, prices in GBP
including VAT, lowercase hyphenated file names, conventional commits
(checked by a commit hook and in CI), and no `eslint-disable` without a
written reason.

## CI/CD

| Workflow       | Trigger                                | What it does                                                                                                                                              |
| -------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ci.yml`       | pull requests, pushes to `main`        | Lint, type-check, test with coverage, validate data, determinism check, build, site checks (links, HTML, axe, Lighthouse), security. Each blocks the next |
| `research.yml` | Mondays 06:00 UTC, or manual           | Runs the backend and opens a `research/YYYY-MM-DD` pull request with a change summary. Never pushes to `main`, never deploys                              |
| `deploy.yml`   | after CI succeeds on `main`, or manual | Builds the site, deploys to GitHub Pages, smoke-tests the live URL                                                                                        |

Notes:

- Third-party actions are pinned to full commit SHAs. Every job has a
  timeout and minimum permissions.
- The built site is uploaded as the `site` artifact on every CI run, for
  review on pull requests.
- A research run that fails opens or updates one tracking issue. A guard
  failure still opens the pull request, labelled `needs-attention`.
- The research workflow opens its pull request with `GITHUB_TOKEN`. That
  needs **Settings > Actions > General > Allow GitHub Actions to create and
  approve pull requests**. Without it, the run pushes `research/YYYY-MM-DD`,
  then fails. Its error and job summary link the branch, so a person can
  open the pull request.
- Pull requests opened with the default `GITHUB_TOKEN` do not trigger other
  workflows. To have CI run on research pull requests automatically, give
  `research.yml` a fine-grained token or GitHub App token; otherwise close
  and reopen the pull request to start CI.
- The research workflow needs no secret today. If an agent adapter is
  added, store its API key as a repository secret and pass it to the
  research job only.

### Rollback

Revert the offending commit on `main` through a pull request. CI runs and
`deploy.yml` redeploys the previous state. `deploy.yml` can also be run by
hand to redeploy `main`.

## Repository settings (set by a human)

- **Pages**: Settings → Pages → Source: "GitHub Actions".
- **Branch protection on `main`**: pull request required, the `ci.yml`
  checks required, linear history, no force pushes.
- **CODEOWNERS** review on `data/`, `results/`, `profiles/` and
  `packages/contracts/` (see `.github/CODEOWNERS`).
- **Actions**: Settings → Actions → General → tick "Allow GitHub Actions to
  create and approve pull requests". Without it, `research.yml` collects
  the data but cannot open its pull request.
- **Dependabot** is configured in `.github/dependabot.yml`: npm and GitHub
  Actions, grouped weekly.

## Licence

Apache-2.0. See [`LICENSE`](LICENSE).
