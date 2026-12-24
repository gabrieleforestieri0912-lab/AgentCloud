import { StreamableHTTPError } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { expect, it } from "vitest";

import { isUnauthorized } from "./client";

it("riconosce una chiave rifiutata dallo status, non solo dal testo", () => {
  expect(isUnauthorized(new StreamableHTTPError(401, "Error POSTing to endpoint: "))).toBe(true);
  expect(isUnauthorized(new StreamableHTTPError(403, "Error POSTing to endpoint: "))).toBe(true);
  expect(isUnauthorized(new StreamableHTTPError(500, "Error POSTing to endpoint: "))).toBe(false);
  expect(isUnauthorized(new Error("fetch failed"))).toBe(false);
});
