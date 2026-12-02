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

  it("rejects control characters and backslashes", () => {
    expect(safeNext("/\t/evil.com")).toBe("/dashboard");
    expect(safeNext("/\r/evil.com")).toBe("/dashboard");
    expect(safeNext("/\n/evil.com")).toBe("/dashboard");
    expect(safeNext("/\u0000/evil.com")).toBe("/dashboard");
    expect(safeNext("\\evil.com")).toBe("/dashboard");
  });

  it("rejects the encoded tab payload after decoding", () => {
    const next = new URLSearchParams("next=%2F%09%2Fevil.com").get("next");
    expect(next).toBe("/\t/evil.com");
    expect(safeNext(next)).toBe("/dashboard");
  });

  it("keeps encoded slashes as a same-site path", () => {
    expect(safeNext("/%2F/evil.com")).toBe("/%2F/evil.com");
  });

  it("rejects dot steps that resolve to //host", () => {
    expect(safeNext("/..//evil.com")).toBe("/dashboard");
    expect(safeNext("/.//evil.com")).toBe("/dashboard");
    expect(safeNext("/%2e%2e//evil.com")).toBe("/dashboard");
    expect(safeNext("/%2E%2E//evil.com")).toBe("/dashboard");
    expect(safeNext("/./%2F/evil.com")).toBe("/dashboard");
    expect(safeNext("/tasks/../..//evil.com")).toBe("/dashboard");
  });

  it("keeps paths that only contain dots inside a step", () => {
    expect(safeNext("/notes/v1.2")).toBe("/notes/v1.2");
    expect(safeNext("/notes/..abc")).toBe("/notes/..abc");
  });
});

