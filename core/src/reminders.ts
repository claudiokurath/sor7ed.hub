import { claimDueReminders, releaseReminderClaim, type ClaimedReminder } from "./queries.js";
import { sendReminder } from "./whatsapp/service.js";
import { WhatsAppSendError } from "./whatsapp/client.js";

export interface ReminderRunSummary {
  claimed: number;
  sent: number;
  skipped: number;
  dropped: number;
  retrying: number;
}

type Send = (userId: string, userPhone: string, item: { title: string; shortId: string; url: string }) => Promise<void>;
type Log = (message: string, detail: Record<string, unknown>) => void;

/** One reminder tick. Each reminder is claimed (marked sent) before its send:
 *  - sent, or an uncertain outcome: stays claimed, never sent twice;
 *  - a WhatsApp send error (rejected by Meta, invalid page address): dropped
 *    and logged, so a reminder that always fails cannot block the queue;
 *  - any other error happens before a send starts (database, opt-out
 *    check), so the claim is released and retried within a day.
 * No message text or phone number is logged. */
export async function processDueReminders(send: Send = sendReminder, log: Log = (m, d) => console.error(m, d)): Promise<ReminderRunSummary> {
  // UPDATE ... RETURNING does not keep the subquery's order.
  const due: ClaimedReminder[] = (await claimDueReminders())
    .sort((a, b) => a.reminderAt.getTime() - b.reminderAt.getTime() || a.id.localeCompare(b.id));
  const summary: ReminderRunSummary = { claimed: due.length, sent: 0, skipped: 0, dropped: 0, retrying: 0 };
  for (const item of due) {
    if (!item.userWhatsappVerified || !item.userPhone) {
      summary.skipped++;
      continue;
    }
    try {
      await send(item.userId, item.userPhone, { title: item.title, shortId: item.shortId, url: item.url });
      summary.sent++;
    } catch (error) {
      if (error instanceof WhatsAppSendError) {
        summary.dropped++;
        log("Reminder not retried after a WhatsApp send error", { itemId: item.id, outcome: error.outcome, status: error.status ?? null });
        continue;
      }
      let released = false;
      try {
        released = await releaseReminderClaim(item.id, item.reminderAt);
      } catch {
        /* Still claimed: it is not retried, which is never a duplicate. */
      }
      if (released) summary.retrying++;
      else summary.dropped++;
      log(released ? "Reminder will be retried; nothing was sent" : "Reminder given up; nothing was sent", { itemId: item.id });
    }
  }
  return summary;
}
