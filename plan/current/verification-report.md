# Verification Report - 0000017-price-drop-feed

## What ran

- `pnpm ci:local`: every step passed, with 354 unit tests and 56 end-to-end tests.
- The real build, its link check, its HTML check, and an XML parse of `dist/feed.xml`.

## Per criterion

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | Unit test | verified | 10 drops, largest first, each with its stable id |
| REQ-001 AC-2 | Unit test | verified | Each pick is new to its profile top 10. One snapshot gives no entries |
| REQ-002 AC-1 | Unit test with jsdom | verified | The feed and each entry carry the required Atom elements and absolute links |
| REQ-002 AC-2 | Unit test with jsdom | verified | A model with `<`, `>`, `&`, and quotes parses back unchanged |
| REQ-003 AC-1 | e2e | verified | The feed and the JSON file list the same 18 ids, with 10 drops |
| REQ-003 AC-2 | e2e | verified | The head links the feed as Atom. The footer links both files |

## Real data

- The 2027-01-02 feed holds 3 drops and 7 picks.
- The largest drop: a MacBook Pro 16-inch (M4 Pro, 48GB) at Hoxton Macs, down £200 to £2,095.
- Python's XML parser reads the feed. The link check resolves 4,292 internal links.

## Observations

- The quick search e2e test failed once on query key order. The fix checks each parameter, and 5 repeats pass.
