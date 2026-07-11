# Assumptions

First-class artifacts, not apologies (§8). Every unverifiable belief lives
here as (belief, confidence %, post-launch validation method). Updated at
every retrospective.

## Charter hypotheses (§3)

| # | Belief | Confidence | Validation method |
|---|---|---|---|
| H1 | LINE is the dominant booking channel for target salons | verified — LINE ubiquity in TH | confirm in Slice 1 retro via pilot traffic |
| H2 | Tiers ฿399 / ฿899 / ฿1,499 per month clear willingness-to-pay | 55% | paid-pilot conversion ≥ 30% at tier 1 |
| H3 | Clients will pay PromptPay deposits when asked by AI | 60% | deposit-request acceptance ≥ 50% in Slice 2 |
| H4 | Claude-class LLM achieves ≥ 90% Thai booking-intent accuracy | 70% | eval set pass rate, Slice 1 gate |
| H5 | Opn (Omise) supports PromptPay QR for our flow | 80% | Slice 2 desk research + sandbox test |
| H6 | Infra + LLM cost ≤ ฿150/salon/month at tier-1 usage | 65% | cost dashboard, reviewed each architecture review |

## Working assumptions (logged in flight)

| ID | Belief | Confidence | Validation method | Slice |
|---|---|---|---|---|
| A-001 | Building SalonOS in the `salonos/` subdirectory of the existing `sayasys/safeeval` repo (which hosts an unrelated project) is acceptable; the charter's tree is rooted at `salonos/` and no fresh repo was provisioned | 75% | Owner confirms on the S0 PR; ADR-0005 records the decision and the migration path to a dedicated repo | S0 |
| A-002 | `scripts/verify` needs no database (lint + typecheck + test + build only, per §6.1's explicit definition); DB-dependent tests arrive in S1 with an ephemeral local Supabase in CI | 85% | Revisit at S1 design when RLS tests land | S0 |
| A-003 | pnpm-via-corepack is an acceptable prerequisite for the Fresh-Clone Test (bootstrap enables corepack automatically when pnpm is absent) | 90% | Fresh-clone runs on contributor machines | S0 |
| A-004 | Vercel region `sin1` (Singapore) gives acceptable latency for Thailand | 85% | p95 webhook latency once S1 pilot traffic flows | S0 |
| A-005 | LINE webhook must be acknowledged fast (~2s) so agent work cannot run inline in the request; S1 needs an async processing design (queue or waitUntil) | 80% | S1 design phase + LINE docs desk research | S0 |
