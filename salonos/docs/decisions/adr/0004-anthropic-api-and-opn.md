# ADR-0004: Anthropic API for NLU/agents; Opn for PromptPay

- Status: Accepted
- Date: 2026-07-11
- Slice: S0

## Decision

All NLU and agent reasoning uses the Anthropic API (Sonnet-class by default;
model routing per task is an H6 lever). Payments (S2 deposits) use Opn
(Omise) for PromptPay QR.

## Rationale

H4 bets on Claude-class Thai booking-intent accuracy ≥ 90% — validated by an
eval set at the S1 gate, with an NLU-hardening slice as the re-plan trigger
if it misses. Opn is a Thai payment processor with first-class PromptPay
support and a sandbox (H5 validated by desk research + sandbox test in S2).

## Rejected alternatives

- **Self-hosted/open-weights NLU** — Thai instruction-following quality is
  the product's core risk; trading accuracy for cost before H4 is even
  measured is backwards. Revisit only via the H6 re-plan trigger.
- **Rule/keyword-based intent parsing** — exactly the "dumb LINE OA
  auto-reply" the product exists to beat.
- **Stripe** — PromptPay support in Thailand is not its strength; Opn is
  local-first. **2C2P** — enterprise onboarding weight for a bootstrap-stage
  product.
