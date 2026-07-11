import type { TimeSlot } from "./entities";

/**
 * Two half-open intervals [start, end) overlap iff each starts before the
 * other ends. Back-to-back slots (a.end === b.start) do NOT conflict — a
 * 10:00–11:00 gel set can be followed by an 11:00 appointment.
 */
export function slotsOverlap(a: TimeSlot, b: TimeSlot): boolean {
  return a.start < b.end && b.start < a.end;
}

/**
 * Returns the subset of existing slots that conflict with the candidate.
 * The S1 availability engine builds on this primitive; it lives in domain
 * so the booking rule is identical in the webhook path and the dashboard.
 */
export function findConflicts(existing: readonly TimeSlot[], candidate: TimeSlot): TimeSlot[] {
  return existing.filter((slot) => slotsOverlap(slot, candidate));
}
