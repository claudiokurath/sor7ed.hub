import { describe, expect, it } from "vitest";
import { cardBody } from "./card-copy.js";
describe("useful card text", () => {
  const base = { title: "A useful page", url: "https://www.example.org/page" };
  it("adds only existing source text and explicitly supplied context", () => {
    expect(cardBody(base)).toBe("A useful page\n\nexample.org");
    expect(cardBody({ ...base, description: "A short description", note: "For Saturday", toolResult: "£20/month" })).toContain("For later: For Saturday");
    expect(cardBody({ ...base, description: "A short description" })).toContain("A short description");
  });
  it("bounds Unicode content while retaining note and source", () => {
    const value = cardBody({ title: "😀".repeat(500), url: `https://${"a".repeat(63)}.${"b".repeat(63)}.${"c".repeat(63)}.example.org`, description: "x".repeat(2000), toolResult: "r".repeat(2000), note: "n".repeat(160) });
    expect(Array.from(value).length).toBeLessThanOrEqual(1000);
    expect(value).toContain("For later: " + "n".repeat(160));
    expect(value.endsWith("example.org")).toBe(true);
    expect(value).not.toContain("\ufffd");
  });
  it("normalizes control characters in captured text", () => {
    expect(cardBody({ ...base, note: "For\nSaturday\u0000" })).toContain("For later: For Saturday");
  });
});
