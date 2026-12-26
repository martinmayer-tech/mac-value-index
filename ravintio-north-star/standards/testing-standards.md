# RAVINTIO Testing Standards

Tests are the requirements' executable counterpart. Every acceptance criterion becomes a test, every contract becomes a contract test, every edge case the requirements identify becomes a test case.

---

## 1. Test Pyramid

Every component must have tests at three levels:

| Level | What It Tests | Speed | Scope | Required Coverage |
|-------|--------------|-------|-------|-------------------|
| **Unit** | Pure functions, business logic, transformations | Fast (< 100ms each) | Single function/class | Every exported pure function |
| **Integration** | API endpoints, database queries, service interactions | Medium (< 5s each) | Single component boundary | Every endpoint, every query |
| **Contract** | Cross-component interface agreements | Medium | Component boundary pair | Every consumed interface |

We recommend E2E tests at the component level but do not require them.

---

## 2. Agentic TDD & Requirement Traceability

Agents must employ **Agentic TDD (Test-Driven Development)** to guarantee semantic correctness deterministically, rather than evaluating success probabilistically.

**The Agentic TDD Loop:**
1. Read the functional requirement (`plan/current/requirements/req-*.md`).
2. Write the failing test case *first*.
3. Execute the test to verify it fails (establishing the boundary).
4. Write the implementation logic.
5. Execute the test to verify it passes.

**Requirement Traceability:**
Every functional requirement must be explicitly traceable to a test. You MUST include the requirement ID in the test description or suite name.

```javascript
// Correct: Traceable to req-001-auth
describe("req-001-auth: user login flow", () => {
  test("returns 401 when password is mathematically invalid", () => {
    // ...
  })
})
```

**Rules:**
- Test names describe behaviour, not implementation: "returns 404 when order does not exist" not "test getOrder"
- One assertion concept per test. Multiple `expect` calls are fine if they verify the same logical assertion.
- No shared mutable state between tests, and no test interdependence - each test sets up its own data and all tests must pass in any order.

---

## 3. What to Test

Always test the happy path for every acceptance criterion, error cases, boundary conditions, and state transitions. Never test framework internals, private implementation details, or third-party library behaviour.

<!-- rule: tests-no-head-diff -->
A test never compares the working tree with `HEAD` or another moving ref. After someone commits the work, the diff is empty and the test passes with no check. Diff against a fixed base commit, or plant a fixture in a scratch repo and diff that. `test-0000550-req-002-no-head-diffs.sh` fails any suite that runs `git diff` against `HEAD`, `HEAD~n`, `HEAD^`, `@`, `ORIG_HEAD`, or `FETCH_HEAD`.

<!-- rule: tests-source-repo-only -->
A pack test that reads a file outside the pack folder passes `SOURCE_ONLY` from `tests/helpers.mjs` as its options. Such files include `docs/`, `product.yml`, and the workflow copy. The test then skips in a repo that imports the pack. `consumer-suite.test.mjs` runs the pack suite in a scratch consumer repo and fails on a test that lacks the skip (ADR-0064).

---

## 4. Test Data

Use factories or builders, not raw object literals repeated across tests. Test data should be minimal - only fields relevant to the test. Never use production data or hardcode dates. Database tests must clean up after themselves or use transactions that roll back.

---

## 5. Mocking

Contract tests verify the mock matches reality. If a consumer test mocks a service, the provider must have a corresponding contract test that verifies the mock's behaviour.

---

## 6. Flakiness Policy

A flaky test is worse than no test - it erodes trust in the suite. If a test fails intermittently, fix it or delete it. Do not retry-and-ignore. All tests must be deterministic - use dependency injection for time, randomness, and external state.

---

## 7. Coverage

Coverage is a proxy, not a target. The goal is confidence that the code meets the requirements.

| Metric | Minimum | Target |
|--------|---------|--------|
| Line coverage | 80% | 90%+ |
| Branch coverage | 70% | 85%+ |
| Critical path coverage | 100% | 100% |

"Critical path" = the primary user-facing flows identified in the design requirements' acceptance criteria.

---

## 8. Test scope per phase

A repo names its baseline and full-suite command in the optional `baselineCommand` key of `product.yml`. `scripts/baseline-command.mjs` prints it, or exits 3 when the key is absent, so P0 asks the human for it. P0, P2, and P3 run that command.

A TDD cycle runs the new test and the tests that cover the files the unit changed. The agent starts one full suite run in the background after the last requirement turns green, and fixes any failure before P2 completes. Each cycle appends a `Tests run:` line to the build log.

At P0, the run records the suites that fail on the base commit in `plan/current/baseline-failures.md`, with `scripts/baseline-failures.mjs record`. At P3, `scripts/baseline-failures.mjs check` prints each failed suite as `inherited:` or `new:` and exits 1 on a new one. P3 stops only on a new suite and lists the inherited ones in the build report.

<!-- rule: shp-ci-duration-target --> The CI duration target is 420 seconds per run. The north-star skill records each run as a `CI duration:` marker after the merge. A later governance report shows the longest one. A run above the target is a breach in the report. It never fails the gate.

P3 runs the suite in a clean clone of `HEAD` with `scripts/clean-clone-test.mjs`. Untracked files, ignored caches, and local state then cannot change the result. The script prints an `OS gap:` line when the local OS is not among the `runs-on` values of the CI workflow. After a fix, P3 reruns the failed suites first and then runs the full suite once before acceptance.

## 9. Scratch files

<!-- rule: scratch-under-tmpdir --> A test or agent writes scratch files under `$TMPDIR` and never to a hard-coded `/tmp` path. A suite that makes a temp folder removes it with a `trap` on `EXIT`, and exits on `TERM`, `INT`, and `HUP` so that trap runs. No script removes a path by name in a shared temp folder.
