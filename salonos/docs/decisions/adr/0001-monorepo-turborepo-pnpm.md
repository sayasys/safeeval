# ADR-0001: Turborepo + pnpm monorepo, internal packages as source

- Status: Accepted
- Date: 2026-07-11
- Slice: S0

## Decision

One monorepo managed by pnpm workspaces with Turborepo for task
orchestration. Internal packages (`@salonos/domain`, `@salonos/agents`,
`@salonos/ui`) are consumed as TypeScript source through Next.js
`transpilePackages` — no per-package build step.

## Rationale

Domain rules (booking conflicts, action vocabulary) must be identical in the
webhook path, dashboard, and agents; a shared package enforces that. Source
consumption removes an entire class of stale-build bugs and keeps
`scripts/verify` to a single `next build`.

## Rejected alternatives

- **Polyrepo** — coordination overhead across ~4 packages with one deployable
  buys nothing; slice-by-slice development wants atomic cross-package commits.
- **Nx** — heavier tooling and generator ecosystem than a 4-package workspace
  warrants; Turborepo is first-party on Vercel.
- **Built packages (tsc per package)** — adds watch/build orchestration and
  publish-shaped complexity with zero consumers outside this repo.
