import { describe, expect, it } from "vitest";
import { validateTransfer } from "./transfer";

const ETH_FROM = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";
const ETH_TO = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
const base = { chain: "ethereum", from: ETH_FROM, to: ETH_TO, amount: "0.5", balance: "1.0" };

describe("validateTransfer", () => {
  it("accepts a valid transfer", () => {
    expect(validateTransfer(base)).toEqual({ to: "", amount: "", valid: true });
  });

  it("does not show errors for empty fields, but isn't valid", () => {
    expect(validateTransfer({ ...base, to: "", amount: "" })).toEqual({ to: "", amount: "", valid: false });
  });

  it("flags bad recipients", () => {
    expect(validateTransfer({ ...base, to: "0x123" }).to).toMatch(/valid Ethereum address/);
    expect(validateTransfer({ ...base, to: ETH_FROM.toLowerCase() }).to).toMatch(/own address/);
  });

  it("flags bad amounts", () => {
    expect(validateTransfer({ ...base, amount: "0" }).amount).toMatch(/positive/);
    expect(validateTransfer({ ...base, amount: "-1" }).amount).toMatch(/positive/);
    expect(validateTransfer({ ...base, amount: "abc" }).amount).toMatch(/positive/);
    expect(validateTransfer({ ...base, amount: "2" }).amount).toMatch(/balance/);
  });

  it("limits decimals to the token's precision", () => {
    const sol = { chain: "solana", from: "oeYf6KAJkLYhBuR8CiGc6L4D4Xtfepr85fuDgA9kq96", balance: "5" };
    const to = "HAgk14JpMQLgt6rVgv7cBQFJWFto5Dqxi472uT3DKpqk";
    expect(validateTransfer({ ...sol, to, amount: "0.000000001" }).valid).toBe(true);
    expect(validateTransfer({ ...sol, to, amount: "0.0000000001" }).amount).toMatch(/positive/);
  });
});
