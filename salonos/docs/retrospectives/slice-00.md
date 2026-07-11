# Retrospective — Slice 00 (Bootstrap)

- Date: 2026-07-11
- Status: written at code-complete; final sign-off pending CI green + owner
  linking Vercel/Supabase cloud projects (the two items in STATE.md blockers)

## What shipped

The full charter tree under `salonos/`: pnpm + Turborepo workspace, one
Next.js 15 app (dashboard shell + health + signature-verified LINE webhook),
domain/agents/ui packages with unit tests beside source, initial migration
(salons + append-only events with RLS) and idempotent seed, scripts
(bootstrap / verify / migrate / seed / restore-drill), path-scoped GitHub
Actions running `scripts/verify` from clean, `.env.example`, and the docs
spine (STATE, assumptions, parking lot, vision, research, PRD, ADR 0001–0005).

## What went well

- §6.1's explicit definition of `verify` (lint + typecheck + tests + build)
  kept the CI story database-free and fast; the DB pipeline is exercised by
  `bootstrap` locally instead.
- Writing the LINE signature check + tests in S0 means S1 starts from a
  webhook that is already secure rather than a TODO.

## What bit us

- The provided repo was not fresh — it hosts an unrelated project. Cost a
  decision (ADR-0005) and a path-scoped CI workflow; no code impact, but the
  dedicated-repo question is now owner-facing (A-001).
- Vercel/Supabase cloud linking needs credentials an agent doesn't hold, so
  "deployed and smoke-tested" is partially deferred: the pipeline is fully
  transcribed in `infra/`, but the one-time project linking is a manual step
  recorded as the S0 blocker.

## Assumptions updated

A-001..A-005 added (see `assumptions.md`); no charter hypotheses moved.

## Carry into S1

- Decide async webhook processing (A-005) and CI database strategy (A-002)
  in S1 design phase.
- Promote PWA + Playwright e2e parking-lot items into the S1 PRD.
- S1 gate metric: Thai booking-intent eval ≥ 90% (H4) — build the eval set
  before the agent, not after.
