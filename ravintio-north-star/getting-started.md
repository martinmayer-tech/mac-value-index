# Getting Started with RAVINTIO

> Step-by-step instructions for humans setting up a RAVINTIO project.
> For day-to-day operations reference, see [project-operations.md](project-operations.md). For deep pipeline mechanics, see [pipeline-reference.md](pipeline-reference.md).

---

## Prerequisites

- Claude Code
- Node (the hooks and scripts run as `node` scripts)
- A terminal with Bash (macOS/Linux) or PowerShell (Windows)

---

## New Project

### 1. Add the pack

Copy the `ravintio-north-star/` folder into your repository root. This folder is all you need. It contains the skills, templates, standards, hooks, and setup scripts.

Setup copies only committed files. Run `git init` if the folder is not a repository, then commit the pack before you run setup.

### 2. Create the project structure

```
mkdir -p plan/current plan/changelog plan/backlog src docs
```

These are the core working directories:

- `plan/` holds the change in progress and its records.
  - `plan/current/` is the change in progress: `feature-brief.md`, `design.md`, `build-log.md`, and the plan artifacts.
  - `plan/_archive/` holds completed runs, filed at ship.
  - `plan/changelog/` holds one change record per feature (`{feature-id}-{YYYY-MM-DD}.md`).
  - `plan/backlog/` holds deferred items.
- `src/` holds component source code, tests, and component manifests (`component.yml`).
- `docs/` holds the living repository documentation, always current. It includes the component registry and dependency graph.
- `ravintio-overrides/` holds your customisations: project instructions, capability skills, setup config, and library standards. Setup never overwrites it. See [project-operations.md, Customising](project-operations.md#customising-with-ravintio-overrides).

See [feature-structure.md](../plan/feature-structure.md) for the full layout.

### 3. Run the setup script

Setup supports one tool target, `claude-code`.

#### Basic setup

```bash
# macOS / Linux
chmod +x ravintio-north-star/setup.sh
./ravintio-north-star/setup.sh claude-code
```

```powershell
# Windows (PowerShell)
.\ravintio-north-star\setup.ps1 claude-code
```

If the pack or `ravintio-overrides/` holds an uncommitted file, setup lists each file and copies nothing. Commit or discard the files, then run setup again. Setup has no flag to skip this check.

Setup installs:

- Skill folders with YAML frontmatter into `.claude/skills/`, auto-discovered by Claude Code. Setup prunes retired skills.
- No copies of templates, standards, or schemas. Skills read them from `ravintio-north-star/` by full path.
- Enforcement hooks wired into `.claude/settings.json`.
- The `CLAUDE.md` boot file.
- Git hooks and the orchestrator sentinel machinery, activated automatically.
- The `plan/current/` folder.
- The backlog id counter `plan/backlog/.next-id` and the backlog index `plan/backlog/index.md`. The loop commits both together at its first step.

Setup removes skills that you place straight into `.claude/skills/`. Keep your own skills in `ravintio-overrides/capability-skills/`, and setup installs them with the pack's skills.

To see every flag, run `./ravintio-north-star/setup.sh --help`.

#### Check, update, and remove

| Task | Command |
|------|---------|
| Check that the install is healthy | `./ravintio-north-star/setup.sh claude-code --doctor` |
| Update the pack from a newer copy | `./ravintio-north-star/setup.sh claude-code --update ../north-star/ravintio-north-star` |
| Remove the setup changes | `./ravintio-north-star/setup.sh claude-code --uninstall` |
| Turn strict mode off | `./ravintio-north-star/setup.sh claude-code --no-strict-orchestrator` |

Doctor exits 1 and names each problem. Update copies the pack from a local folder, commits the new pack files, and runs setup again with the flags in `plan/state/claude-code.md`. Uninstall removes only what setup wrote, keeps your own files and your `plan/` records, and refuses while a run is active.

A re-run without a strict flag keeps strict mode as it is.

→ **Git guardrails and the orchestrator sentinel** come on automatically with setup. See [project-operations.md](project-operations.md) for how they work and how to enable strict mode.

### 4. Write your north star

Copy the template and write a few loose lines: the goal, any limits, and the quality bar.

```bash
cp ravintio-north-star/templates/north-star.template.md plan/north-star.md
```

You don't write feature briefs. The agent splits the north star into a roadmap at `plan/roadmap.md` and writes a brief for each feature.

Every agent response begins with a prefix, from `P0 Discovery:` to `P4 Ship:`, or `Supervise:` between features. See [pipeline-reference.md, Phase indicators](pipeline-reference.md#phase-indicators) for the full table.

### 5. Start the loop

Open Claude Code in the project. The auto-trigger hook loads the orchestrator at the start of the session. Then type:

```
Run the RAVINTIO North Star loop.
```

The `ravintio-north-star` skill writes the roadmap, then runs each feature through P0 to P4 with no human gate. The agent confirms each design against the north star and records each choice in an ADR. It squash-merges each PR after a clean P3 and green CI. It stops only for an exception or a north-star conflict. When the roadmap ends, it writes `plan/north-star-report.md` and stops.

To redirect the work, edit `plan/roadmap.md` or `plan/north-star.md`. The agent reads both again before each feature.

Every change takes this route. A small change is a small run, not a different pipeline.

---

## Joining a RAVINTIO repo

If you clone a repo that already holds `ravintio-north-star/`, you have the pack but not the guards. The git hooks setting and the local setup marker do not travel with a clone. Run this once after you clone:

```bash
./ravintio-north-star/setup.sh claude-code
```

On Windows, run `.\ravintio-north-star\setup.ps1 claude-code`. Then run the same command with `--doctor` to confirm the install. If a clone has the pack but no guards, the first session of Claude Code reports it.

---

## Day-to-day commands

| You want to | Say or run |
|-------------|------------|
| Start a change | `Run the RAVINTIO pipeline.` and name the feature brief |
| Stop and resume later in a new session | `pause`. The orchestrator writes `plan/current/pause.md`. |
| Shelve a change and return to `main` | `park`. The orchestrator pushes the branch and raises a chore PR that files a parked backlog entry. |
| Skip a phase | `skip {phase}`. The orchestrator records the skip in `plan/current/.skips`. |
| Check the install | `./ravintio-north-star/setup.sh claude-code --doctor` |

If a hook blocks an action, its message names the next step. For the rules behind each hook, see [hook-enforcement.md](standards/hook-enforcement.md).

---

## Next Steps

| Topic | Where to look |
|-------|---------------|
| Git guardrails and how enforcement works | [project-operations.md](project-operations.md#git-guardrails) |
| Orchestrator sentinel and strict mode | [project-operations.md](project-operations.md#strict-orchestrator-mode) |
| Customising with ravintio-overrides | [project-operations.md](project-operations.md#customising-with-ravintio-overrides) |
| Updating the pack | [project-operations.md](project-operations.md#updating-the-pack) |
| What to commit | [project-operations.md](project-operations.md#what-to-commit) |
| Retrofit an existing project | [project-operations.md](project-operations.md#retrofit-an-existing-project) |
| Phase mechanics and confirmation gates | [pipeline-reference.md](pipeline-reference.md) |
| The 16 skills and who dispatches whom | [pipeline-reference.md, Skills](pipeline-reference.md#skills) |
