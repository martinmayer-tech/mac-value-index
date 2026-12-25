# Plan reference: Test impact causes

> Read this file when you run the Test impact scan. The plan `SKILL.md` points here from its Pack Index. Each cause below tells you what to grep for when the run triggers it. "The test folders" are the repo's own test folders from the stack declaration, or `tests/`, `test/`, and `__tests__/`.

- <!-- rule: piv-cause-api-change --> **Public interface change:** the run changes a function signature, an HTTP route, an event payload, or a CLI flag. Grep the test folders for the old name, route, or field. List each match.
- <!-- rule: piv-cause-schema-change --> **Schema or data shape change:** the run changes a database schema, a data contract, or a fixture shape. Grep the test folders and any fixture folder for the table, field, or file name. List each match.
- <!-- rule: piv-cause-output-order --> **Output change:** the run adds, removes, or moves a line or field that code prints or returns. Grep the test folders for the text of each changed line, and for snapshot files that hold it. List each match.
- <!-- rule: piv-cause-path-move --> **Path move:** the run renames or moves a file or folder. Grep the test folders, config files, and CI workflows for the old path. List each match.
- <!-- rule: piv-cause-workflow-job --> **Workflow job or step edit:** the run adds or edits a CI job or step. Grep for the workflow file name and the job name. List each match.
- <!-- rule: piv-cause-new-test-file --> **New test file:** the run adds a test file. Check that the test runner picks it up, through its glob or config. Name the runner config in the unit.
- <!-- rule: piv-cause-diff-reader --> **Diff reader:** the run adds a unit that reads a git diff or a file list. Name a test world for each of add, rename, and delete. Git lists a rename apart from an add, so a world that adds every file as new misses it. List the three worlds in the unit's tests.
- <!-- rule: piv-cause-hook-change --> **Hook change:** the run adds, removes, or changes a RAVINTIO hook or a git hook. Grep `ravintio-north-star/setup.sh`, `ravintio-north-star/setup.ps1`, and `ravintio-north-star/setup/` for the hook name. List each match.
