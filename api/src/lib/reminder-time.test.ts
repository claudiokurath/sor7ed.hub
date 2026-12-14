import { describe, expect, it } from "vitest";
import { parseReminderOffset } from "./reminder-time.js";

const at = (iso: string) => new Date(iso);
const parse = (text: string, now: string) => parseReminderOffset(text, at(now))?.toISOString() ?? null;

describe("REMIND times are UK wall-clock times", () => {
  it("tomorrow is 9am London time in summer and in winter", () => {
    expect(parse("tomorrow", "2026-07-15T12:00:00Z")).toBe("2026-07-16T08:00:00.000Z");
    expect(parse("tomorrow", "2026-12-14T12:00:00Z")).toBe("2026-12-15T09:00:00.000Z");
  });

  it("uses the London date just after midnight, when UTC is still on the previous day", () => {
    // 23:30 UTC on 15 July is 00:30 BST on 16 July.
    expect(parse("tomorrow", "2026-07-15T23:30:00Z")).toBe("2026-07-17T08:00:00.000Z");
  });

  it("keeps 9am across the clocks going back", () => {
    // Friday 23 October (BST) + 3 days = Monday 26 October (GMT).
    expect(parse("3 days", "2026-10-23T12:00:00Z")).toBe("2026-10-26T09:00:00.000Z");
  });

  it("a weekday later today means today; earlier today means next week", () => {
    // Friday 17 July 2026, 10:00 BST.
    expect(parse("friday 5pm", "2026-07-17T09:00:00Z")).toBe("2026-07-17T16:00:00.000Z");
    expect(parse("friday 9am", "2026-07-17T09:00:00Z")).toBe("2026-07-24T08:00:00.000Z");
    expect(parse("monday", "2026-07-17T09:00:00Z")).toBe("2026-07-20T08:00:00.000Z");
  });

  it("reads 12am, 12pm, 24-hour times, minutes and 'at'", () => {
    const now = "2026-12-14T12:00:00Z"; // Monday, GMT
    expect(parse("friday 12am", now)).toBe("2026-12-18T00:00:00.000Z");
    expect(parse("friday 12pm", now)).toBe("2026-12-18T12:00:00.000Z");
    expect(parse("friday 17:45", now)).toBe("2026-12-18T17:45:00.000Z");
    expect(parse("friday at 10:30am", now)).toBe("2026-12-18T10:30:00.000Z");
    expect(parse("friday  10am", now)).toBe("2026-12-18T10:00:00.000Z");
  });

  it("weekend is the next Saturday at 10am, today if still ahead", () => {
    expect(parse("weekend", "2026-07-18T08:00:00Z")).toBe("2026-07-18T09:00:00.000Z"); // Sat 09:00 BST
    expect(parse("this weekend", "2026-07-19T12:00:00Z")).toBe("2026-07-25T09:00:00.000Z"); // Sunday
  });

  it("hours count from now, up to a year", () => {
    expect(parse("2 hours", "2026-12-14T12:00:00Z")).toBe("2026-12-14T14:00:00.000Z");
    expect(parse("1 hour", "2026-12-14T12:00:00Z")).toBe("2026-12-14T13:00:00.000Z");
    expect(parse("8760 hours", "2026-12-14T12:00:00Z")).toBe("2027-12-14T12:00:00.000Z");
  });

  it("refuses anything out of range or not understood instead of producing an invalid date", () => {
    const now = "2026-12-14T12:00:00Z";
    for (const text of [
      "99999999999 hours", "8761 hours", "0 hours", "0 days", "366 days", "9999 days",
      "friday 25pm", "friday 13pm", "friday 0am", "friday 24", "friday 10:75",
      "friday blah", "fridayish", "", "next week", "-1 hours",
    ]) {
      expect(parseReminderOffset(text, at(now)), text).toBeNull();
    }
  });

  it("never returns an invalid date for any number of hours or days", () => {
    for (let digits = 1; digits <= 12; digits++) {
      for (const unit of ["hours", "days"]) {
        const result = parseReminderOffset(`${"9".repeat(digits)} ${unit}`, at("2026-12-14T12:00:00Z"));
        if (result) expect(Number.isNaN(result.getTime())).toBe(false);
      }
    }
  });
});
