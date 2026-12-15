// REMIND times are wall-clock times in the UK, where the confirmation is
// shown (Europe/London), not in the server's own zone (UTC on Fly/Vercel).
const ZONE = "Europe/London";
export const MAX_REMINDER_DAYS = 365;
const DAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: ZONE, year: "numeric", month: "numeric", day: "numeric",
  hour: "numeric", minute: "numeric", hourCycle: "h23", weekday: "long",
});

type WallClock = { year: number; month: number; day: number; hour: number; minute: number; weekday: number };

function londonWallClock(at: Date): WallClock {
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    formatter.formatToParts(at).find(p => p.type === type)!.value;
  return {
    year: Number(part("year")), month: Number(part("month")), day: Number(part("day")),
    hour: Number(part("hour")), minute: Number(part("minute")),
    weekday: DAY_NAMES.indexOf(part("weekday").toLowerCase()),
  };
}

/** The instant a London clock shows the given date and time. Day overflow
 * (day 32, etc.) rolls over like Date.UTC. In the spring-forward gap the
 * result lands just after the change, which is fine for a reminder. */
function londonInstant(year: number, month: number, day: number, hour: number, minute: number): Date {
  const wanted = Date.UTC(year, month - 1, day, hour, minute);
  let t = wanted;
  for (let i = 0; i < 2; i++) {
    const shown = londonWallClock(new Date(t));
    t += wanted - Date.UTC(shown.year, shown.month - 1, shown.day, shown.hour, shown.minute);
  }
  return new Date(t);
}

function atLondonTime(now: Date, daysAhead: number, hour: number, minute: number): Date {
  const today = londonWallClock(now);
  return londonInstant(today.year, today.month, today.day + daysAhead, hour, minute);
}

/** The earliest future time on that weekday (today counts if still ahead). */
function nextWeekday(now: Date, weekday: number, hour: number, minute: number): Date {
  const ahead = (weekday - londonWallClock(now).weekday + 7) % 7;
  const candidate = atLondonTime(now, ahead, hour, minute);
  return candidate.getTime() > now.getTime() ? candidate : atLondonTime(now, ahead + 7, hour, minute);
}

/** Parses the text after REMIND, already lower-cased and trimmed. Returns
 * null for anything not understood or out of range (never an invalid Date,
 * which would make the database write throw and the webhook retry). */
export function parseReminderOffset(input: string, now: Date = new Date()): Date | null {
  const text = input.replace(/\s+/g, " ").trim();

  if (text === "tomorrow") return atLondonTime(now, 1, 9, 0);
  if (text === "weekend" || text === "this weekend") return nextWeekday(now, 6, 10, 0);

  const hours = text.match(/^(\d{1,5}) ?(?:hours?|hrs?)$/);
  if (hours) {
    const n = Number(hours[1]);
    return n >= 1 && n <= MAX_REMINDER_DAYS * 24 ? new Date(now.getTime() + n * 3_600_000) : null;
  }

  const days = text.match(/^(\d{1,3}) ?days?$/);
  if (days) {
    const n = Number(days[1]);
    return n >= 1 && n <= MAX_REMINDER_DAYS ? atLondonTime(now, n, 9, 0) : null;
  }

  const day = text.match(/^(sunday|monday|tuesday|wednesday|thursday|friday|saturday)(?: (?:at )?(\d{1,2})(?::(\d{2}))? ?(am|pm)?)?$/);
  if (day) {
    let hour = 9;
    let minute = 0;
    if (day[2] !== undefined) {
      hour = Number(day[2]);
      minute = Number(day[3] ?? "0");
      const meridiem = day[4];
      if (minute > 59) return null;
      if (meridiem) {
        if (hour < 1 || hour > 12) return null;
        hour = (hour % 12) + (meridiem === "pm" ? 12 : 0);
      } else if (hour > 23) {
        return null;
      }
    }
    return nextWeekday(now, DAY_NAMES.indexOf(day[1]!), hour, minute);
  }
  return null;
}
