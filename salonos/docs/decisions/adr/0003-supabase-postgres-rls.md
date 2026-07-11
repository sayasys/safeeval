# ADR-0003: Supabase Postgres with RLS on salon_id

- Status: Accepted
- Date: 2026-07-11
- Slice: S0

## Decision

Supabase Postgres is the system of record. Multi-tenancy is a `salon_id`
column on every tenant-scoped table, enforced by Row Level Security keyed on
a `salon_id` JWT claim. The `events` table is the append-only AI-action spine
(§9): update/delete revoked, every agent action recorded with rationale.
Migrations are timestamped SQL files in `db/migrations/`, forward-only,
immutable after merge, applied by `scripts/migrate`.

## Rationale

Postgres RLS makes tenant isolation a database property instead of an
application discipline — a stray query cannot leak another salon's clients.
Supabase adds auth, storage (client photos, S3), automated daily backups,
and a local CLI stack that satisfies infrastructure-as-committed-config.

## Rejected alternatives

- **Database-per-tenant** — operationally heavy at ฿399/month price points;
  RLS gives sufficient isolation for this data class.
- **Firebase/Firestore** — no SQL, weak relational modeling for
  bookings/calendars, and RLS-equivalent rules are harder to test.
- **Plain RDS + hand-rolled auth** — rebuilds what Supabase ships; ops cost
  violates the H6 budget.
- **Supabase-CLI-managed migrations (`supabase migration`)** — ties migration
  history to CLI internals; a 40-line `scripts/migrate` keeps the charter's
  `db/migrations/` layout and stays transparent.
