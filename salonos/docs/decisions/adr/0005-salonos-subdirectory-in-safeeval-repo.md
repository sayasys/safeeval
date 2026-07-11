# ADR-0005: Build in the `salonos/` subdirectory of sayasys/safeeval

- Status: Accepted (provisional — owner may promote to a dedicated repo)
- Date: 2026-07-11
- Slice: S0

## Context

The execution charter assumes a fresh repository rooted at `salonos/`, but
the working environment provided is `sayasys/safeeval`, which hosts an
unrelated existing project (its own `package.json`, `src/`, `docs/`, CI).
The charter forbids clarifying questions; a decision was required.

## Decision

Build the entire SalonOS workspace under `salonos/` at the repo root —
matching the charter's directory tree byte-for-byte — and add a path-scoped
CI workflow (`.github/workflows/salonos-verify.yml`). Nothing outside
`salonos/` and that one workflow file is touched; the existing project's
files and CI are unaffected.

## Rationale

- Zero risk to the existing project; the alternative (mingling at root) would
  collide with its `package.json`, `docs/`, and ASCII-only CI gate.
- The charter's tree is literally rooted at `salonos/`, so all charter paths
  (e.g. `docs/STATE.md`) resolve unambiguously as `salonos/docs/STATE.md`.
- Fully reversible: `git filter-repo --subdirectory-filter salonos` (or a
  plain copy at this early stage) extracts a clean dedicated repo later.

## Rejected alternatives

- **Mingle at repo root** — collides with the existing project; unworkable.
- **Create a new repository** — the agent has no authorization to provision
  repos for the owner's account, and the session is explicitly scoped to
  this repo and branch.

## Follow-up

Logged as assumption A-001 and a parking-lot item: owner decides at S0
review whether to extract a dedicated repo (recommended before S1 pilot
traffic, while history is small). Vercel Root Directory settings in
`infra/vercel/README.md` already account for the subdirectory.
