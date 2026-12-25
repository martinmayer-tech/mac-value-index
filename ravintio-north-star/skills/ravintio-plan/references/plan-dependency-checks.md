# Plan reference: dependency checks

> Read this file when the run adds, changes, or audits a dependency. The `ravintio-plan` `SKILL.md` points here from its Pack Index.

<!-- rule: plan-audit-refresh -->
3. If a requirement targets advisories or dependency versions, re-run the dependency audit before P1 ends. Use the repo's own audit command from the stack declaration. Log `Audit: re-run at P1 ({result})` in the build log. If the fix needs a library outside the `Approved dependencies` list, record it in an ADR and add it to the list.
4. <!-- rule: plan-latest-version --> For each new or changed dependency, confirm from its registry that the version is the latest stable release. Log `Version: {name} {version} latest at {registry} ({time})` in the build log. `ravintio-north-star/standards/library-standards/_version-policy.md` holds the rule.
