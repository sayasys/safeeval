# Desk research — Slice 00 (Bootstrap)

Scope: stack viability only. Market/competitor research belongs to S1's
research doc, where it informs the first client-facing PRD.

## Findings

### Monorepo tooling
- Turborepo 2.x + pnpm workspaces is the mainstream Next.js monorepo setup;
  Vercel builds it natively (Root Directory + "include files outside root").
- Internal packages consumed as TypeScript source via `transpilePackages`
  avoid a per-package build step entirely at this scale (3 packages, 1 app).

### Next.js 15 on Vercel
- App Router route handlers serve webhook endpoints; the raw request body is
  available via `request.text()`, which LINE signature verification requires.
- Vercel's Git integration provides per-PR preview deploys and merge-driven
  production deploys with zero pipeline code — matches §6.5's environment
  ladder exactly.
- Singapore (`sin1`) is the closest Vercel region to Thailand.

### LINE Messaging API (bootstrap-relevant subset)
- Webhooks are signed with HMAC-SHA256 (channel secret) delivered in
  `x-line-signature`; verification must run against the raw body bytes.
- LINE expects a fast 200 acknowledgment and retries on timeout — real agent
  work must be asynchronous (logged as assumption A-005 for S1 design).

### Supabase
- CLI runs a full local stack in Docker (`supabase start`); config is a
  committed `config.toml`, satisfying infrastructure-as-committed-config.
- RLS policies can key on JWT claims (`auth.jwt() ->> 'salon_id'`) for
  per-tenant isolation; the service-role key bypasses RLS by design, so
  server code paths must be deliberate about which key they hold.
- Automated daily backups with 30-day retention are a platform feature on
  paid plans (verify plan tier before the first architecture review).

## Open questions carried forward
- CI database story for RLS tests (S1): `supabase start` in GitHub Actions
  vs. plain Postgres service container. Decide in S1 design (A-002).
- Async webhook processing mechanism (S1): Vercel `waitUntil`, QStash-style
  queue, or Supabase queue. Decide in S1 design (A-005).
