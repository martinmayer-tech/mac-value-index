# Validate reference: security stop

> Read this file when the code leaves a critical or high finding unmitigated. The `ravintio-validate-and-accept` `SKILL.md` points here from its Pack Index.

If the code leaves any critical or high finding unmitigated, STOP:

```
P3 Validate: Blocked: {n} unmitigated critical or high security findings. Approve a mitigation or accept the risk.
```

Commit and push the security report before the stop. After the human acts, resume from the build log.
