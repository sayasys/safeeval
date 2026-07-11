# ADR-0002: One deployable Next.js 15 app on Vercel

- Status: Accepted
- Date: 2026-07-11
- Slice: S0

## Decision

A single Next.js 15 app (`apps/web`) serves both the owner dashboard
(mobile-first) and all API route handlers, including `/api/line/webhook`.
Deployed on Vercel, region `sin1`; per-PR previews and merge-driven
production deploys via the Git integration.

## Rationale

At 1–5-chair-salon scale, one deploy target means one env-var store, one
domain, one log stream, and zero service-to-service auth. The environment
ladder (§6.5) falls out of Vercel's Git integration with no pipeline code.

## Rejected alternatives

- **Separate webhook gateway service** — a second deploy target buys nothing
  at this scale; LINE's fast-ack constraint is handled by async processing
  design (S1), not by a dedicated ingress service.
- **Self-hosted (Fly/Railway/VPS)** — cheaper at scale but adds ops burden
  now; revisit at an architecture review if H6 unit economics force it.
