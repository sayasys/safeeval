/**
 * Closed action vocabulary (§9). Every agent action must be one of these
 * strings — actions outside the vocabulary are impossible, not discouraged:
 * the orchestrator refuses to dispatch anything that fails `isAgentAction`.
 *
 * The vocabulary grows only alongside the slice that implements the action
 * (S1 ships the reception/scheduling verbs; S2 adds deposits/reminders; …).
 * Adding a verb requires the implementing slice's PRD to list it.
 */
export const ACTION_VOCABULARY = [
  // S1 — reception & scheduling
  "reply_to_client",
  "propose_booking",
  "confirm_booking",
  "cancel_booking",
  // S2 — no-show killer
  "send_reminder",
  "request_deposit",
  "offer_waitlist_slot",
] as const;

export type AgentAction = (typeof ACTION_VOCABULARY)[number];

export function isAgentAction(value: string): value is AgentAction {
  return (ACTION_VOCABULARY as readonly string[]).includes(value);
}

/**
 * Actions that MUST NOT execute without explicit owner approval (§9):
 * money movement, cancelling a client, or messaging more than one client
 * at once. Enforced by the orchestrator before dispatch, not by prompt.
 */
export const APPROVAL_REQUIRED_ACTIONS = [
  "request_deposit",
  "cancel_booking",
] as const satisfies readonly AgentAction[];

export function requiresOwnerApproval(action: AgentAction): boolean {
  return (APPROVAL_REQUIRED_ACTIONS as readonly AgentAction[]).includes(action);
}
