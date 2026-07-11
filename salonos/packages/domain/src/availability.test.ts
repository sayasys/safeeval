import { describe, expect, it } from "vitest";
import { findConflicts, slotsOverlap } from "./availability";

const slot = (start: string, end: string) => ({
  start: `2026-07-11T${start}:00+07:00`,
  end: `2026-07-11T${end}:00+07:00`,
});

describe("slotsOverlap", () => {
  it("detects a straddling overlap", () => {
    expect(slotsOverlap(slot("10:00", "11:00"), slot("10:30", "11:30"))).toBe(true);
  });

  it("detects full containment", () => {
    expect(slotsOverlap(slot("10:00", "12:00"), slot("10:30", "11:00"))).toBe(true);
  });

  it("treats back-to-back slots as non-conflicting", () => {
    expect(slotsOverlap(slot("10:00", "11:00"), slot("11:00", "12:00"))).toBe(false);
  });

  it("treats disjoint slots as non-conflicting", () => {
    expect(slotsOverlap(slot("09:00", "10:00"), slot("13:00", "14:00"))).toBe(false);
  });

  it("is symmetric", () => {
    const a = slot("10:00", "11:00");
    const b = slot("10:30", "11:30");
    expect(slotsOverlap(a, b)).toBe(slotsOverlap(b, a));
  });
});

describe("findConflicts", () => {
  it("returns only the conflicting slots", () => {
    const existing = [slot("09:00", "10:00"), slot("10:00", "11:00"), slot("14:00", "15:00")];
    const conflicts = findConflicts(existing, slot("10:30", "11:30"));
    expect(conflicts).toEqual([slot("10:00", "11:00")]);
  });

  it("returns empty for a free calendar", () => {
    expect(findConflicts([], slot("10:00", "11:00"))).toEqual([]);
  });
});
