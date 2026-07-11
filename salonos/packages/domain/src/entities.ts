/**
 * Core entities. S0 defines only the multi-tenant primitives the bootstrap
 * migration creates; S1 extends these with clients, services, and bookings
 * as part of its data-model delta.
 */

export interface Salon {
  id: string;
  name: string;
  lineChannelId: string | null;
  createdAt: string;
  deletedAt: string | null;
}

/**
 * One row in the append-only event spine. Every AI action is recorded here
 * with its rationale so behavior is replayable and explainable (§9).
 */
export interface DomainEvent {
  id: number;
  salonId: string;
  /** "agent:<role>" | "owner" | "system" */
  actor: string;
  action: string;
  rationale: string | null;
  payload: Record<string, unknown>;
  createdAt: string;
}

export interface TimeSlot {
  /** ISO 8601 instant, inclusive */
  start: string;
  /** ISO 8601 instant, exclusive */
  end: string;
}
