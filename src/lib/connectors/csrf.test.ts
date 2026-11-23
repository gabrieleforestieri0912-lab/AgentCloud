import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { checkCsrf } from "./csrf";

describe("csrf check", () => {
  it("accepts same-origin", () => {
    const req = new NextRequest("http://localhost:3000/api/x", {
      headers: { origin: "http://localhost:3000" },
    });
    expect(checkCsrf(req)).toBe(true);
  });
  it("rejects cross-origin", () => {
    const req = new NextRequest("http://localhost:3000/api/x", {
      headers: { origin: "https://evil.example" },
    });
    expect(checkCsrf(req)).toBe(false);
  });
  it("rejects missing origin", () => {
    const req = new NextRequest("http://localhost:3000/api/x");
    expect(checkCsrf(req)).toBe(false);
  });
});
