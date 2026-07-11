# SalonOS

An AI employee for independent nail salons in Thailand. The wedge is a LINE
receptionist that never misses a booking; everything else — reminders,
deposits, CRM, marketing, inventory, finance — is earned expansion. Flat
subscription, zero commission, the salon keeps its customer data.

See `docs/vision.md` for positioning and `docs/STATE.md` for exactly where
the build currently stands (a cold engineer resumes from STATE.md, the
latest retrospective, and assumptions.md — nothing else).

## Quick start

Prerequisites: Node 22 (see `.nvmrc`), Docker, [Supabase CLI](https://supabase.com/docs/guides/local-development),
Postgres client tools (`psql`). pnpm is enabled automatically via corepack.

```sh
scripts/bootstrap   # fresh clone → deps → local Supabase → migrate → seed
pnpm dev            # dashboard on http://localhost:3000
scripts/verify      # lint + typecheck + tests + build — what CI runs
```

`scripts/bootstrap` is idempotent and degrades gracefully: without Docker or
the Supabase CLI it sets up the app half and tells you what's missing.

## Layout

```
apps/web/          Next.js 15: owner dashboard + API routes (incl. LINE webhook)
packages/domain/   entities, booking rules, availability engine
packages/agents/   orchestrator + role agents, closed action vocabulary
packages/ui/       shared components + Thai-first design tokens
infra/             vercel + supabase config — all committed (§6.4)
db/migrations/     YYYYMMDDHHMM__description.sql — forward-only, immutable after merge
db/seed/           synthetic data only, never real PII
scripts/           bootstrap · verify · migrate · seed · restore-drill
tests/e2e/         booking-flow, deposit-flow (arrive with S1/S2)
scratch/           gitignored, swept at every slice close
docs/              vision · STATE · assumptions · parking-lot · research/
                   product/ · decisions/adr/ · retrospectives/
```

A file's location must be predictable from its type alone; placement
disputes are settled by ADR (`docs/decisions/adr/`).

## Non-negotiables

- Every AI action lands in the append-only `events` table with a rationale.
- Agents act only through the closed action vocabulary (`packages/agents`).
- Money movement, cancelling a client, or messaging >1 client at once
  requires explicit owner approval. Owner override is universal and one-tap.
- Multi-tenancy is Postgres RLS on `salon_id`, not application discipline.
- CI green on `scripts/verify` is the only accepted proof of done.
