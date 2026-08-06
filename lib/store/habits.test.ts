import { format, subDays } from "date-fns";
import type { HabitLog } from "@/lib/types";

// Mock Supabase client and toast before importing the store
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: () => ({
      select: () => ({ data: null, error: null }),
      insert: () => ({ data: null, error: null }),
      update: () => ({ error: null }),
      delete: () => ({ error: null }),
    }),
  }),
}));

vi.mock("@/lib/store/toast", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

import { doneSetFor, currentStreak, bestStreak } from "./habits";

describe("doneSetFor", () => {
  it("returns empty set when no logs match", () => {
    const logs: HabitLog[] = [
      { id: "1", habit_id: "habit-a", user_id: "u", completed_on: "2024-01-01" },
    ];
    expect(doneSetFor(logs, "habit-b")).toEqual(new Set());
  });

  it("returns set of completed_on for matching habit", () => {
    const logs: HabitLog[] = [
      { id: "1", habit_id: "habit-a", user_id: "u", completed_on: "2024-01-01" },
      { id: "2", habit_id: "habit-a", user_id: "u", completed_on: "2024-01-03" },
      { id: "3", habit_id: "habit-b", user_id: "u", completed_on: "2024-01-02" },
    ];
    const result = doneSetFor(logs, "habit-a");
    expect(result).toEqual(new Set(["2024-01-01", "2024-01-03"]));
  });
});

describe("currentStreak", () => {
  it("returns 0 for empty set", () => {
    expect(currentStreak(new Set())).toBe(0);
  });

  it("counts consecutive days ending today", () => {
    const today = format(new Date(), "yyyy-MM-dd");
    const yesterday = format(subDays(new Date(), 1), "yyyy-MM-dd");
    const done = new Set([today, yesterday]);
    expect(currentStreak(done)).toBe(2);
  });

  it("counts up to yesterday if today is not marked", () => {
    const yesterday = format(subDays(new Date(), 1), "yyyy-MM-dd");
    const dayBefore = format(subDays(new Date(), 2), "yyyy-MM-dd");
    const done = new Set([yesterday, dayBefore]);
    expect(currentStreak(done)).toBe(2);
  });

  it("respects non-consecutive days", () => {
    const today = format(new Date(), "yyyy-MM-dd");
    const dayBefore = format(subDays(new Date(), 2), "yyyy-MM-dd");
    const done = new Set([today, dayBefore]);
    expect(currentStreak(done)).toBe(1);
  });
});

describe("bestStreak", () => {
  it("returns 0 for empty set", () => {
    expect(bestStreak(new Set())).toBe(0);
  });

  it("returns 1 for single day", () => {
    expect(bestStreak(new Set(["2024-01-01"]))).toBe(1);
  });

  it("counts longest streak correctly", () => {
    const days = [
      "2024-01-01",
      "2024-01-02",
      "2024-01-03",
      "2024-01-05",
      "2024-01-06",
      "2024-01-07",
      "2024-01-08",
      "2024-01-09",
      "2024-01-10",
    ];
    expect(bestStreak(new Set(days))).toBe(6);
  });
});
