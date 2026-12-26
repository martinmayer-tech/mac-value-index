# Build Report - 0000004-site-class-filter

## Parallelism

- All four units ran in sequence. U2 to U4 each read the hardware view from U1.
- The primary agent ran every unit itself.

## Self-corrections

- The device class select reused the id `find-class`, which the LLM-size select held. Avoidable: grep for an id before adding one.

## Improvement suggestions

- P2: run the e2e suite at the end of each island unit, not only in P3.
- P3: a heredoc that writes three reports in one call failed with an empty tool error. Write each report with its own call.

## Stops

Stops: none

## Inherited failures

Inherited failures: none
