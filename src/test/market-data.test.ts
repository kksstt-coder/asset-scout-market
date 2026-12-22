import { describe, expect, it } from "vitest";
import { INSTRUMENTS, formatChange, selectInstruments } from "@/lib/market-data";

describe("selectInstruments", () => {
  it("keeps only the chosen category", () => {
    const metals = selectInstruments(INSTRUMENTS, { category: "metals", query: "" });
    expect(metals.map((i) => i.symbol)).toEqual(["XAUUSD", "XAGUSD"]);
  });

  it("searches by symbol and by name", () => {
    expect(selectInstruments(INSTRUMENTS, { category: "all", query: "btc" })[0]?.symbol).toBe("BTCUSD");
    expect(selectInstruments(INSTRUMENTS, { category: "all", query: "Silver" })[0]?.symbol).toBe("XAGUSD");
    expect(selectInstruments(INSTRUMENTS, { category: "all", query: "zzz" })).toEqual([]);
  });

  it("sorts by change in both directions", () => {
    const desc = selectInstruments(INSTRUMENTS, { category: "all", query: "", sort: "desc" });
    const asc = selectInstruments(INSTRUMENTS, { category: "all", query: "", sort: "asc" });
    expect(desc[0]?.symbol).toBe("BTCUSD");
    expect(asc[0]?.symbol).toBe("USDJPY");
  });
});

describe("formatChange", () => {
  it("shows a sign and two decimals", () => {
    expect(formatChange(0.12)).toBe("+0.12%");
    expect(formatChange(-0.21)).toBe("-0.21%");
  });
});
