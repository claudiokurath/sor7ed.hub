import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { saveActionRequestHash } from "./save-actions.js";

describe("save action payload identity", () => {
  const content = { url: "https://partner.example/guide", title: "A useful guide" };

  it("has stable identity regardless of object-property order", () => {
    expect(saveActionRequestHash(content)).toBe(saveActionRequestHash({ title: content.title, url: content.url }));
    expect(saveActionRequestHash(content)).toMatch(/^[a-f0-9]{64}$/);
  });

  it("detects changes to every persisted content field", () => {
    const original = saveActionRequestHash({ ...content, description: "Original", imageUrl: "https://partner.example/a.jpg" });
    for (const change of [
      { url: "https://partner.example/other" },
      { title: "A changed title" },
      { description: "Changed" },
      { imageUrl: "https://partner.example/b.jpg" },
    ]) {
      expect(saveActionRequestHash({ ...content, description: "Original", imageUrl: "https://partner.example/a.jpg", ...change }))
        .not.toBe(original);
    }
  });

  it("keeps missing optional artwork stable across a retry", () => {
    expect(saveActionRequestHash(content)).toBe(saveActionRequestHash({ ...content, description: undefined, imageUrl: undefined }));
  });
});

describe("private save context identity", () => {
  const content = { url: "https://example.org/page", title: "Page" };
  it("retains deployed hashes for captures without context", () => {
    const old = createHash("sha256").update(JSON.stringify([content.url, content.title, null, null])).digest("hex");
    expect(saveActionRequestHash(content)).toBe(old);
    expect(saveActionRequestHash({ ...content, note: "" })).toBe(old);
  });
  it("rejects changed notes and snapshots on the same action", () => {
    const a = { ...content, note: "For Saturday", toolResult: { slug: "adhd-tax-calculator" as const, text: "£10/month" } };
    expect(saveActionRequestHash(a)).not.toBe(saveActionRequestHash({ ...a, note: "For Sunday" }));
    expect(saveActionRequestHash(a)).not.toBe(saveActionRequestHash({ ...a, toolResult: { ...a.toolResult, text: "£20/month" } }));
    expect(saveActionRequestHash(a)).not.toBe(saveActionRequestHash({ ...a, toolResult: { ...a.toolResult, slug: "decision-paralysis-solver" } }));
  });
});
