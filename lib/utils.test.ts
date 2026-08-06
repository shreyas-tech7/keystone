import { format, isToday } from "date-fns";
import { cn, todayKey, formatDue, isOverdue, relativeTime, tempId, initials } from "./utils";

describe("cn", () => {
  it("joins truthy class strings", () => {
    expect(cn("a", "b", "c")).toBe("a b c");
  });

  it("filters falsy values", () => {
    expect(cn("a", false, "b", null, undefined, "", "c")).toBe("a b c");
  });

  it("returns empty string for all falsy", () => {
    expect(cn(false, null, undefined, "")).toBe("");
  });
});

describe("todayKey", () => {
  it("returns YYYY-MM-DD format for today", () => {
    const result = todayKey();
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(isToday(new Date())).toBe(true);
  });

  it("formats a given date correctly (local timezone)", () => {
    const date = new Date();
    date.setFullYear(2026, 7, 6);
    date.setHours(15, 30, 0);
    expect(todayKey(date)).toBe(format(date, "yyyy-MM-dd"));
  });
});

describe("formatDue", () => {
  it("returns null for null/undefined input", () => {
    expect(formatDue(null)).toBeNull();
    expect(formatDue(undefined as unknown as null)).toBeNull();
  });

  it("returns 'Today' for today's date", () => {
    const today = new Date().toISOString();
    expect(formatDue(today)).toBe("Today");
  });

  it("returns 'Tomorrow' for tomorrow's date", () => {
    const tomorrow = addDaysLocal(new Date(), 1);
    expect(formatDue(tomorrow.toISOString())).toBe("Tomorrow");
  });

  it("returns 'Yesterday' for yesterday's date", () => {
    const yesterday = addDaysLocal(new Date(), -1);
    expect(formatDue(yesterday.toISOString())).toBe("Yesterday");
  });
});

function addDaysLocal(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

describe("isOverdue", () => {
  it("returns false for null date", () => {
    expect(isOverdue(null, false)).toBe(false);
  });

  it("returns false for completed tasks", () => {
    const pastDate = addDaysLocal(new Date(), -1);
    expect(isOverdue(pastDate.toISOString(), true)).toBe(false);
  });

  it("returns false for today's date", () => {
    const now = new Date();
    expect(isOverdue(now.toISOString(), false)).toBe(false);
  });

  it("returns true for yesterday", () => {
    const yesterday = addDaysLocal(new Date(), -1);
    expect(isOverdue(yesterday.toISOString(), false)).toBe(true);
  });
});

describe("relativeTime", () => {
  it("returns a string ending with 'ago'", () => {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    expect(relativeTime(oneHourAgo.toISOString())).toMatch(/ago$/);
  });
});

describe("tempId", () => {
  it("returns a string starting with 'tmp_'", () => {
    expect(tempId()).toMatch(/^tmp_/);
  });

  it("generates unique IDs", () => {
    const ids = new Set(Array.from({ length: 100 }, () => tempId()));
    expect(ids.size).toBe(100);
  });
});

describe("initials", () => {
  it("returns '?' for null/undefined", () => {
    expect(initials(null)).toBe("?");
    expect(initials(undefined)).toBe("?");
  });

  it("returns first two chars uppercased for email", () => {
    expect(initials("user@example.com")).toBe("US");
  });
});
