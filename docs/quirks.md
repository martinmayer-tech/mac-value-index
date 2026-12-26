# Quirks

Known deviations from the plan, the design, or the pack defaults. Each line names the ADR that records it.

- Component manifests live beside the code in `apps/` and `packages/`, not under `src/` (ADR-0003).
- ESLint and Prettier skip the RAVINTIO pack and its plan records (ADR-0004).
- Listing input defaults `deviceClass` to `mac` and `os` to `macos` (ADR-0002).
- `pnpm audit` ignores two `domutils` advisories until `cheerio` updates (ADR-0006).
