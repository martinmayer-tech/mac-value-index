# Library Version Policy

> Applies to all agents that add or choose a dependency. Follow these rules before you write a dependency manifest, a Compose file, or a runbook.

---

## Rules

### 1. Target the latest stable release

<!-- rule: lib-latest-stable -->
Use the latest stable release of every dependency that a step adds or chooses, in any phase. The rule covers these:
- libraries
- services
- Docker images
- external tools
- the versions that a runbook installs

<!-- rule: lib-no-old-major -->
If code or a runbook targets an older major, move it to the latest. Never pin the old major or use a vendor's migration bridge. The one exception is a compatibility constraint that `quirks.md` documents.

### 2. Exact or tilde pinning: no `^latest` or floating ranges

| Ecosystem | Correct | Incorrect |
|-----------|---------|-----------|
| npm / package.json | `"zod": "3.23.8"` or `"~3.23.8"` | `"^3.23.8"`, `"latest"`, `"*"` |
| Python / pyproject.toml | `zod = "3.23.8"` or `zod = "~3.23.8"` | `zod = ">=3.23"` without upper bound |
| Go / go.mod | pinned via `go get library@v1.2.3` | floating pseudo-versions without good reason |
| Rust / Cargo.toml | `zod = "=1.2.3"` or `"~1.2"` | `"*"` or overly broad ranges |

Lockfiles commit exact resolutions and are the ground truth.

### 3. Check the changelog before upgrading

Before bumping a major version, read the changelog for breaking changes. Record the review in `quirks.md` if the upgrade required code changes.

### 4. Peer dependency satisfaction

Mismatched peer dependencies are a CI failure, not a warning.

### 5. Avoid-list exception

If an avoid-listed library is the only viable option for a specific requirement, record the exception in `src/{component-id}/docs/quirks.md` with:
- The avoided library and version
- Why no alternative exists
- What would trigger a re-evaluation

Do not silently use an avoided library. The exception must be documented.
