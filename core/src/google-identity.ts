import { eq, sql } from "drizzle-orm";
import { db } from "./client.js";
import { users } from "./schema.js";

export type GoogleSigninResult =
  | { status: "signed_in"; userId: string }
  // The address is on an account whose ownership of it was never proven.
  | { status: "email_unproven" }
  // The address is on an account already linked to a different Google login.
  | { status: "google_mismatch" }
  // More than one account holds the address in different letter cases.
  | { status: "email_conflict" };

/** A Google sign-in authenticates only:
 *  - the account already linked to this Google login, or
 *  - an account whose copy of this address was proven: a legacy import ledger
 *    row recording it as verified (Google, or the old site's verification), or
 *  - a new account when no account holds the address.
 * An account whose email came from an unverified form entry (for example a
 * legacy member import) is never linked or opened by email alone, and an
 * existing Google link is never replaced. Nothing is merged. */
export async function resolveGoogleSignin(googleId: string, rawEmail: string): Promise<GoogleSigninResult> {
  const email = rawEmail.trim().toLowerCase();
  return db.transaction(async (tx) => {
    const [linked] = await tx.select({ id: users.id }).from(users).where(eq(users.googleId, googleId)).limit(1);
    if (linked) return { status: "signed_in", userId: linked.id };

    const { rows } = await tx.execute<{ id: string; google_id: string | null; email_proven: boolean }>(sql`
      SELECT u.id, u.google_id,
        EXISTS(SELECT 1 FROM legacy_member_imports l
          WHERE l.member_id = u.id AND lower(l.verified_email) = lower(u.email)) AS email_proven
      FROM users u WHERE lower(u.email) = ${email}
      FOR UPDATE OF u`);
    if (rows.length > 1) return { status: "email_conflict" };
    const holder = rows[0];
    if (holder) {
      if (holder.google_id) return { status: "google_mismatch" };
      if (!holder.email_proven) return { status: "email_unproven" };
      const [updated] = await tx.update(users).set({ googleId })
        .where(sql`${users.id} = ${holder.id} AND ${users.googleId} IS NULL`)
        .returning({ id: users.id });
      if (!updated) throw new Error("Google sign-in raced another link; retry");
      return { status: "signed_in", userId: updated.id };
    }

    // A concurrent first sign-in for the same address or Google login makes
    // this insert a no-op; the caller asks the person to retry, which then
    // takes one of the paths above.
    const [created] = await tx.insert(users).values({ email, googleId }).onConflictDoNothing().returning({ id: users.id });
    if (!created) throw new Error("Google sign-in raced another sign-in; retry");
    return { status: "signed_in", userId: created.id };
  });
}
