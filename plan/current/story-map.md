---
title: "Story Map - 0000002-cross-platform-benchmarks"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000002-cross-platform-benchmarks

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Choose parts | List wanted CPU and GPU pages | US-001 | REQ-001 |
| Read scores | Parse a CPU page | US-002 | REQ-002 |
| Read scores | Parse a GPU page | US-002 | REQ-002 |
| Publish the table | Write and validate `data/pc-parts.json` | US-001, US-002 | REQ-003 |
| Use the scores | Rank PC listings | none | gap: out of scope |

## Gaps

- Rank PC listings: roadmap row 3 owns it, so it is out of scope here.
