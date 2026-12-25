# Validate reference: Docker build target

> Read this file when `plan/current/design.md` declares `Build target: docker`. The text moved verbatim from `SKILL.md` (ADR-0038).

## Build target: docker

<!-- rule: oa-validate-build-target --> When `plan/current/design.md` declares `Build target: docker`, run every CI check inside the container (`docker build`, then `docker run --rm {image} {check-command}`). Never run checks against the host toolchain. Expect a missing host runtime. It is not a failure. Report results from container output.
