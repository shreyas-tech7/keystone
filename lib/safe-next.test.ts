import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it("keeps a plain path", () => {
    expect(safeNext("/tasks")).toBe("/tasks");
    expect(safeNext("/notes?id=1")).toBe("/notes?id=1");
  });

  it("falls back when missing", () => {
    expect(safeNext(null)).toBe("/dashboard");
    expect(safeNext(undefined)).toBe("/dashboard");
    expect(safeNext("")).toBe("/dashboard");
  });

  it("rejects values that would leave the site", () => {
    expect(safeNext("@evil.com")).toBe("/dashboard");
    expect(safeNext("//evil.com")).toBe("/dashboard");
    expect(safeNext("/\\evil.com")).toBe("/dashboard");
    expect(safeNext("https://evil.com")).toBe("/dashboard");
    expect(safeNext(".evil.com")).toBe("/dashboard");
  });
});
