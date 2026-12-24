import { describe, it, expect } from "vitest";
import { checkQrFit, qrMode, qrLength } from "./qr-capacity";

describe("qrMode", () => {
  it("picks the most compact mode the encoder would pick", () => {
    expect(qrMode("12345")).toBe("numeric");
    expect(qrMode("HELLO WORLD")).toBe("alphanumeric");
    expect(qrMode("HTTPS://EXAMPLE.COM")).toBe("alphanumeric");
    // Lowercase is not in the QR alphanumeric set.
    expect(qrMode("hello")).toBe("byte");
    expect(qrMode("héllo")).toBe("byte");
    expect(qrMode("😀")).toBe("byte");
  });

  it("treats the empty string as numeric, the cheapest mode", () => {
    expect(qrMode("")).toBe("numeric");
  });
});

describe("qrLength", () => {
  it("counts UTF-8 bytes in byte mode, not UTF-16 code units", () => {
    expect(qrLength("abc")).toBe(3);
    expect(qrLength("é")).toBe(2); // 2 bytes, though "é".length === 1
    expect(qrLength("😀")).toBe(4); // 4 bytes, though "😀".length === 2
  });

  it("counts characters in numeric and alphanumeric modes", () => {
    expect(qrLength("12345")).toBe(5);
    expect(qrLength("HELLO")).toBe(5);
  });
});

describe("checkQrFit", () => {
  it("accepts payloads at the exact capacity limit", () => {
    expect(checkQrFit("a".repeat(2331), "M").fits).toBe(true);
    expect(checkQrFit("a".repeat(2953), "L").fits).toBe(true);
    expect(checkQrFit("1".repeat(5596), "M").fits).toBe(true);
  });

  it("rejects payloads one unit over the limit", () => {
    expect(checkQrFit("a".repeat(2332), "M").fits).toBe(false);
    expect(checkQrFit("a".repeat(2954), "L").fits).toBe(false);
    expect(checkQrFit("1".repeat(5597), "M").fits).toBe(false);
  });

  it("is stricter at higher error-correction levels", () => {
    const text = "a".repeat(1500);
    expect(checkQrFit(text, "L").fits).toBe(true);
    expect(checkQrFit(text, "M").fits).toBe(true);
    expect(checkQrFit(text, "Q").fits).toBe(true);
    expect(checkQrFit(text, "H").fits).toBe(false); // H caps at 1273 bytes
  });

  it("accounts for multi-byte characters costing more than one unit", () => {
    // 1200 emoji = 4800 UTF-8 bytes, over even level L's 2953.
    const emoji = "😀".repeat(1200);
    expect(emoji.length).toBe(2400); // UTF-16 units would wrongly suggest it fits
    expect(checkQrFit(emoji, "L")).toMatchObject({ fits: false, used: 4800 });
  });

  it("reports the numbers needed to explain the failure", () => {
    expect(checkQrFit("a".repeat(3000), "M")).toEqual({
      fits: false,
      mode: "byte",
      used: 3000,
      max: 2331,
    });
  });

  it("always fits an empty payload", () => {
    expect(checkQrFit("", "H").fits).toBe(true);
  });
});
