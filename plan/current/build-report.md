# Build Report - 0000019-saving-vs-new

## Parallelism

- No subagent ran. U2 displayed what U1 computed.

## Self-corrections

- None in the code. One docs sentence ran to 29 words, and the prose check caught it.

## Improvement suggestions

- P1: add a page weight NFR to every run that changes island props. 0000008 grew `/find/` by about 12.5 KB gzip unmeasured.

## Stops

- Rework 1: PR 28 failed the CI Lighthouse performance budget at 0.78. The find island props had grown to 543 KB with a fourth profile. Packing the figures cut `/find/` to 61,848 B gzip (ADR-0024).

## Inherited failures

Inherited failures: none.
