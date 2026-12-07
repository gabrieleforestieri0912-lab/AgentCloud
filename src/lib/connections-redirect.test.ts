import { describe, expect, it } from "vitest";
import { connectionsUrl } from "./connections-redirect";

describe("connectionsUrl", () => {
  it("keeps the OAuth return params", () => {
    expect(connectionsUrl({ integration: "stripe", status: "connected" })).toBe(
      "/dashboard/connections?integration=stripe&status=connected",
    );
  });
  it("adds the section hash and drops empty values", () => {
    expect(connectionsUrl({ app: "linear", reason: undefined }, "mcp")).toBe(
      "/dashboard/connections?app=linear#mcp",
    );
    expect(connectionsUrl({})).toBe("/dashboard/connections");
  });
});
