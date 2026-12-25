# North-star reference: loop diagram

> Read this file when you need the loop as a diagram. The `ravintio-north-star` `SKILL.md` points here from its Pack Index.

```mermaid
flowchart TD
    A[Session start] --> B{north-star.md has a goal?}
    B -- no --> Q[Question: ask for the north star] --> B
    B -- yes --> C{status achieved?}
    C -- yes --> Z[Report and stop]
    C -- no --> D{roadmap exists?}
    D -- no --> E[Write and commit roadmap] --> F
    D -- yes --> F{an active row?}
    F -- yes --> R[Resume that feature from its build log]
    F -- no --> G{a planned row?}
    G -- no --> L[Loop end] --> Z
    G -- yes --> H[Mark row active, run P0 to P4]
    R --> M[Agent merge]
    H --> M
    M --> N[Mark row shipped, reset branch] --> F
```
