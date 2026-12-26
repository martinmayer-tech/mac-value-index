---
title: "GitHub settings checklist"
summary: "The admin-only repo settings that a human turns on, and the script that checks them."
status: "active"
version: "0.1.0"
---
# GitHub settings checklist

Six repo settings need admin rights, so the agent cannot set them. A human turns them on. The script `ravintio-north-star/scripts/github-settings.mjs` lists and checks them.

## Commands

- `node ravintio-north-star/scripts/github-settings.mjs list` prints the checklist.
- `node ravintio-north-star/scripts/github-settings.mjs check` reads each setting through `gh api`. It prints `on`, `off`, or `unknown` per item and exits 1 unless every item is on.

## Items

| Item | Where to set it |
|------|-----------------|
| `secret-scanning` | **Settings** > **Advanced Security** > **Secret scanning** |
| `push-protection` | **Settings** > **Advanced Security** > **Push protection** |
| `dependabot-security-updates` | **Settings** > **Advanced Security** > **Dependabot security updates** |
| `private-vulnerability-reporting` | **Settings** > **Advanced Security** > **Private vulnerability reporting** |
| `topics` | Repo home > **About** > **Topics** |
| `squash-check-required` | **Settings** > **Rules** > the `main` ruleset > add the `squash-before-main` and `pack-tests` required checks. See [main-ruleset.md](main-ruleset.md) |

## Notes

- A token without admin rights cannot read `security_and_analysis`. The script prints `unknown` for those items.
