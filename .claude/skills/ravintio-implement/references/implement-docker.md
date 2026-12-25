# Implement reference: Docker build target

> Read this file when `plan/current/design.md` declares `Build target: docker`. The text moved verbatim from `SKILL.md` (ADR-0038).

## Build target

<!-- rule: oa-impl-build-target --> When `plan/current/design.md` declares `Build target: docker`:

- <!-- rule: oa-impl-build-target-rules --> Never check host-installed runtimes or tools. Do not run `node`, `python`, `go`, `dotnet`, or equivalents on the host.
- Never fail or warn because a runtime is absent on the host. Expect it to be absent.
- Scaffold Dockerfile-first. Generate the `Dockerfile` and `docker-compose.yml` before any source code.
- All validation runs via `docker build` and `docker run`, never the host toolchain.

When the build target is local, use the host toolchain.
