# End-to-end tests

Charter home for `booking-flow` and `deposit-flow` e2e suites. Empty in S0 by
design: there is no user-facing flow to exercise yet, and installing a
browser-test harness ahead of need would be dead weight in `scripts/verify`.

The Playwright harness is a parked item promoted into S1 alongside the first
real booking flow (`docs/parking-lot.md`). Unit tests live beside source in
`apps/` and `packages/`.
