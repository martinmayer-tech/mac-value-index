/**
 * Shared hook helper: is plan/current/design.md confirmed? (ADR-0004)
 *
 * A design counts as confirmed when one line of it reads, from the start:
 *   Agent confirmed against plan/north-star.md: yes
 *   Human confirmed this design before proceeding: yes
 * A "yes / no" placeholder, a "no", or a missing line does not count.
 *
 * PLACEMENT: this module lives in hooks/enforcement/, beside the hooks that
 * import it. Setup installs that directory as a unit.
 */
const CONFIRMED_RE =
  /^(?:Agent confirmed against plan\/north-star\.md|Human confirmed this design before proceeding):\s*yes\b(?!\s*\/\s*no\b)/im;

export function designConfirmed(content) {
  return CONFIRMED_RE.test(String(content ?? ""));
}
