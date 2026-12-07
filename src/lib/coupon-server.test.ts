import { beforeEach, describe, expect, it, vi } from "vitest";
import { COUPON_CODE, COUPON_MAX_USES } from "./coupon";

let rpcResult: { data: unknown; error: { message: string } | null } = { data: 0, error: null };
const rpcCalls: [string, unknown][] = [];
let hasDb = true;

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () =>
    hasDb
      ? {
          rpc: async (fn: string, args: unknown) => {
            rpcCalls.push([fn, args]);
            return rpcResult;
          },
        }
      : null,
}));

const { releaseCoupon, tryConsumeCoupon } = await import("./coupon-server");

beforeEach(() => {
  rpcCalls.length = 0;
  hasDb = true;
  vi.unstubAllEnvs();
});

describe("tryConsumeCoupon", () => {
  it("rifiuta un codice sbagliato senza toccare il database", async () => {
    expect(await tryConsumeCoupon("NOPE")).toEqual({ ok: false, error: "INVALID_CODE" });
    expect(rpcCalls).toHaveLength(0);
  });

  it("consuma con la funzione atomica del database", async () => {
    rpcResult = { data: 7, error: null };
    expect(await tryConsumeCoupon(COUPON_CODE)).toEqual({ ok: true, remaining: 7 });
    expect(rpcCalls[0]).toEqual([
      "consume_coupon",
      { p_code: COUPON_CODE, p_max_uses: COUPON_MAX_USES },
    ]);
  });

  it("coupon esaurito quando il database restituisce -1", async () => {
    rpcResult = { data: -1, error: null };
    expect(await tryConsumeCoupon(COUPON_CODE)).toEqual({ ok: false, error: "INSUFFICIENT_USES" });
  });

  it("errore del database: fail closed", async () => {
    rpcResult = { data: null, error: { message: "boom" } };
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await tryConsumeCoupon(COUPON_CODE)).toEqual({ ok: false, error: "INSUFFICIENT_USES" });
  });

  it("in produzione senza database il coupon non è mai illimitato", async () => {
    hasDb = false;
    vi.stubEnv("NODE_ENV", "production");
    expect(await tryConsumeCoupon(COUPON_CODE)).toEqual({ ok: false, error: "INSUFFICIENT_USES" });
  });
});

describe("releaseCoupon", () => {
  it("restituisce un uso tramite il database", async () => {
    rpcResult = { data: null, error: null };
    await releaseCoupon(COUPON_CODE);
    expect(rpcCalls[0]).toEqual(["release_coupon", { p_code: COUPON_CODE }]);
  });
});
