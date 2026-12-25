# Validate reference: Missing programs

> Read this file before a report says a program is missing. The text moved verbatim from `SKILL.md` (ADR-0038).

<!-- rule: piv-p3-missing-programs --> **Missing programs.** Run `command -v {program}` before a report says a program is missing. Then look in the common install folders, such as `/opt/homebrew/bin`, `/usr/local/bin`, and `~/.local/bin`. If a search finds the program, run it. A report that names a program as missing lists each command it ran.
