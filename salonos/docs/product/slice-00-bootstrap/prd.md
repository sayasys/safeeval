# PRD — Slice 00: Bootstrap

## Goal

Any engineer or agent can produce a running SalonOS system from a fresh clone
in one command. Everything after S0 builds inside this workspace without
touching setup again.

## Non-goals

- Any client-facing functionality (S1+). The webhook verifies and
  acknowledges; it does not book.
- Real LINE/Anthropic/Opn integration beyond env-var plumbing.
- PWA/offline behavior, e2e browser tests, staging environment (parking lot).

## P0 (must ship in S0)

1. Turborepo + pnpm monorepo matching the charter tree (§6.2): `apps/web`,
   `packages/{domain,agents,ui}`, `db/{migrations,seed}`, `scripts`, `infra`,
   `docs`, `tests/e2e` placeholder, gitignored `scratch/`.
2. `scripts/bootstrap`: fresh clone → deps → local Supabase → migrate → seed →
   `pnpm dev` ready; idempotent; degrades with clear instructions when
   Docker/Supabase CLI are absent.
3. `scripts/verify`: lint + typecheck + full tests + build; CI runs exactly
   this from clean.
4. GitHub Actions workflow running `scripts/verify` on every PR touching
   `salonos/`.
5. LINE webhook route with real signature verification (tested), health
   endpoint, and a Thai-rendering dashboard shell.
6. Initial migration (salons + append-only events with RLS) and synthetic
   seed, proving the migrate/seed pipeline.
7. `.env.example` with every variable commented; `.nvmrc` + `packageManager`
   pin; committed lockfile.
8. Docs spine initialized: STATE.md, assumptions.md (seeded with §3),
   parking-lot.md, vision.md, ADRs 0001–0005, this PRD, retrospective.

## P1 (ship if free, else parking lot)

- Vercel project linked with preview-per-PR + production-on-merge
  (**requires owner account access** — config transcribed in `infra/`,
  linking tracked as an S0 blocker in STATE.md).
- `scripts/restore-drill` local rehearsal (shipped).

## Acceptance criteria

- **Given** a fresh clone on a machine with Node 22, Docker, and the Supabase
  CLI, **when** `scripts/bootstrap && scripts/verify` runs, **then** both exit
  0 with zero manual steps and `pnpm dev` serves the dashboard.
- **Given** a machine without Docker or the Supabase CLI, **when**
  `scripts/bootstrap` runs, **then** it completes the app setup, prints
  exactly what is missing for the database half, and exits 0 (idempotent on
  re-run).
- **Given** a PR touching `salonos/`, **when** CI runs, **then**
  `scripts/verify` executes from clean and gates the merge.
- **Given** a POST to `/api/line/webhook` with a valid `x-line-signature`,
  **when** `LINE_CHANNEL_SECRET` is set, **then** the route returns 200; an
  invalid signature returns 401; a missing secret returns 503.
- **Given** the local database is up, **when** `scripts/migrate` runs twice,
  **then** the second run is a no-op; **when** `scripts/seed` runs twice,
  **then** no duplicate rows exist.

## Data-model delta

New: `salons` (tenancy root, soft-delete column), `events` (append-only AI
action spine with rationale + payload, RLS select policies keyed on the
`salon_id` JWT claim, update/delete revoked). Tracking table `_migrations`
owned by `scripts/migrate`.
