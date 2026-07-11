# SalonOS — Vision

**An AI employee for independent nail salons in Thailand**, expanding later
into adjacent beauty verticals and markets.

## Positioning

GoWabi and marketplaces own the customer relationship and take commission.
Fresha/Booksy are software the owner must operate. LINE OA auto-reply is dumb.
**SalonOS is the salon's own employee: flat subscription, zero commission, the
salon keeps its customer data, and the AI does the work instead of handing the
owner more software.** The wedge is the LINE receptionist that never misses a
booking; everything else is earned expansion.

## Target user & core constraint

Independent Thai salon owner, 1–5 chairs, mobile-only, LINE-first, cash-heavy,
price-sensitive, limited English. She is mid-manicure with wet hands when
bookings arrive. Every feature is judged by one question: **does this capture
revenue or save time without requiring her attention?**

## Metrics

- **North star:** bookings captured per salon per month without owner
  intervention.
- **Guardrail:** owner-override rate < 10% of AI actions (higher means the AI
  is wrong too often to trust).

## Slice sequence

See charter §4 (mirrored in `STATE.md`): S0 bootstrap → S1 LINE receptionist →
S2 no-show killer → S3 CRM → S4 marketing → S5 inventory → S6 finance →
S7 coach → S8 multi-staff → S9 platform.

## AI boundaries (non-negotiable, §9)

Event-sourced spine; closed action vocabulary; mandatory human approval for
money movement, cancelling a client, or messaging more than one client at
once; universal one-tap owner override (every override is an event feeding
the guardrail metric); Thai-language quality is P0 in every client-facing
slice.
