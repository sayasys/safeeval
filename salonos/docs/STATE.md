# STATE

> Resumability contract (§6.4): a cold agent resumes from this file + the
> latest retrospective + `assumptions.md`, nothing else.

| Field | Value |
|---|---|
| Current slice | **S0 — Bootstrap** |
| Current phase | (f) deploy — code complete, verify green locally; awaiting CI green + Vercel/Supabase project linking |
| Last gate passed | none (S0 is the first slice) |
| Next action | Merge the S0 PR once CI is green; link Vercel + Supabase cloud projects per `infra/vercel/README.md` (needs account access); then run phases (g)–(h) and open the S1 gate |
| Blockers | Vercel project + Supabase cloud project require account credentials the agent does not hold — one-time manual linking by the owner, settings transcribed in `infra/` |

## Gate log

| Date | Event |
|---|---|
| 2026-07-11 | S0 started: phases (a) research, (b) PRD, (c) design/data-model, (d) implementation, (e) tests completed in the bootstrap PR |

## Slice sequence (charter §4)

S0 bootstrap → S1 LINE receptionist + booking core → S2 no-show killer →
S3 CRM → S4 marketing → S5 inventory → S6 finance (read-only) → S7 coach →
S8 multi-staff → S9 platform. Hard gate between slices; architecture review +
restore drill after S3, S6, S9.
