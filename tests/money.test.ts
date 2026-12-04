import { describe, expect, it } from "vitest";
import {
  addPaise,
  allocateByBasisPoints,
  assertSafePaise,
  formatPaiseToINR,
  paiseToRupeeString,
  parseRupeesToPaise,
  subtractPaise,
  sumPaise,
} from "@/lib/money";

describe("money utilities (integer paise precision)", () => {
  it("parses decimal strings into exact integer paise without float drift", () => {
    expect(addPaise(parseRupeesToPaise("0.1"), parseRupeesToPaise("0.2"))).toBe(30);
    expect(parseRupeesToPaise("19.99")).toBe(1999);
    expect(parseRupeesToPaise("1,00,000.50")).toBe(10000050);
    expect(parseRupeesToPaise("₹ 250.5")).toBe(25050);
    expect(parseRupeesToPaise(".75")).toBe(75);
    expect(parseRupeesToPaise("-450.25")).toBe(-45025);
    expect(parseRupeesToPaise("-0.00")).toBe(0);
  });

  it("rejects invalid rupee inputs and >2 decimal places", () => {
    expect(() => parseRupeesToPaise("")).toThrow();
    expect(() => parseRupeesToPaise("10.125")).toThrow();
    expect(() => parseRupeesToPaise("abc")).toThrow();
    expect(() => parseRupeesToPaise("12..34")).toThrow();
  });

  it("enforces safe integer paise invariants", () => {
    expect(assertSafePaise(0)).toBe(0);
    expect(() => assertSafePaise(10.5)).toThrow(RangeError);
    expect(() => assertSafePaise(Number.NaN)).toThrow(RangeError);
    expect(() => assertSafePaise(Number.MAX_SAFE_INTEGER + 1)).toThrow(RangeError);
  });

  it("converts paise back to exact decimal strings", () => {
    expect(paiseToRupeeString(0)).toBe("0.00");
    expect(paiseToRupeeString(125005)).toBe("1250.05");
    expect(paiseToRupeeString(-5)).toBe("-0.05");
  });

  it("formats INR using Indian lakh/crore grouping", () => {
    expect(formatPaiseToINR(123456789)).toBe("₹12,34,567.89");
    expect(formatPaiseToINR(24500000, { showPaise: false })).toBe("₹2,45,000");
    expect(formatPaiseToINR(50000, { signed: true })).toBe("+₹500.00");
  });

  it("performs exact addition, subtraction, and basis-point allocation", () => {
    expect(sumPaise([100, 250, 50])).toBe(400);
    expect(subtractPaise(1000, 350)).toBe(650);
    expect(allocateByBasisPoints(10000, 2500)).toBe(2500); // 25% of ₹100.00 = ₹25.00
    expect(allocateByBasisPoints(101, 5000)).toBe(51); // 50% of 101 paise rounded
  });
});
