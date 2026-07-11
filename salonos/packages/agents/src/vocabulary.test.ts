import { describe, expect, it } from "vitest";
import {
  ACTION_VOCABULARY,
  APPROVAL_REQUIRED_ACTIONS,
  isAgentAction,
  requiresOwnerApproval,
} from "./vocabulary";

describe("closed action vocabulary", () => {
  it("accepts every vocabulary action", () => {
    for (const action of ACTION_VOCABULARY) {
      expect(isAgentAction(action)).toBe(true);
    }
  });

  it("rejects actions outside the vocabulary", () => {
    expect(isAgentAction("transfer_money")).toBe(false);
    expect(isAgentAction("delete_client")).toBe(false);
    expect(isAgentAction("")).toBe(false);
  });

  it("requires owner approval for money movement and client cancellation", () => {
    expect(requiresOwnerApproval("request_deposit")).toBe(true);
    expect(requiresOwnerApproval("cancel_booking")).toBe(true);
  });

  it("does not require approval for routine reception actions", () => {
    expect(requiresOwnerApproval("reply_to_client")).toBe(false);
    expect(requiresOwnerApproval("propose_booking")).toBe(false);
  });

  it("keeps every approval-gated action inside the vocabulary", () => {
    for (const action of APPROVAL_REQUIRED_ACTIONS) {
      expect(isAgentAction(action)).toBe(true);
    }
  });
});
