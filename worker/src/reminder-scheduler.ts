import { Queue, Worker } from "bullmq";
import { Redis } from "ioredis";
import { processDueReminders } from "@sor7ed/core";

const connection = new Redis(process.env["REDIS_URL"] ?? "redis://localhost:6379", {
  maxRetriesPerRequest: null,
});

const reminderQueue = new Queue("reminders", { connection });

// Registering with a fixed jobId makes this idempotent across worker
// restarts — re-registering the same repeatable job on every boot doesn't
// create duplicate schedules.
await reminderQueue.add("check-reminders", {}, { repeat: { pattern: "*/5 * * * *" }, jobId: "reminder-check-singleton" });

// Claiming, retry and give-up rules live in core/src/reminders.ts.
export const reminderWorker = new Worker(
  "reminders",
  async () => {
    const summary = await processDueReminders();
    if (summary.claimed) console.log("Reminder run", summary);
  },
  { connection }
);
