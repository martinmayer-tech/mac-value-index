# Discovery - 0000013-fresh-data

## Findings

- The site shows the 2026-12-06 snapshot on 2027-01-02. On 2026-12-29 the human found a 64 GB Mac Studio in the ranking that had sold out.
- Each weekly research run since 2026-11-30 collected, scored, and pushed a `research/{date}` branch. Each then failed at "Open a pull request" with "GitHub Actions is not permitted to create or approve pull requests".
- The fix is the repository setting **Allow GitHub Actions to create and approve pull requests**. Only an admin can change it. The workflow's error names no fix, and the tracking issue links only the run.
- `research/2026-12-28` holds a snapshot and results built with the current scoring code.
- The home page warns when a snapshot is over 14 days old at build time. Other pages show no data age. The footer says prices change but gives no date.
- A listing is in a snapshot only if its source showed it in stock on the collection date.

## Decisions

- The workflow keeps failing when it cannot open the pull request, so the tracking issue still updates. Its error and the job summary name the setting and link the ready compare page.
- Every page footer states the collection date and that stock may have changed since.
- The home page warns after 8 days, one weekly cycle plus a day.
- This run ships two real snapshots: 2026-12-28 from the research branch, and 2027-01-02 collected by the agent.
