/** Database diagnostics must never include SQL, parameters or saved content. */
export function databaseErrorMetadata(error: unknown): { databaseCode: string; constraint?: string } {
  let current = error;
  for (let depth = 0; depth < 5 && current && typeof current === "object"; depth++) {
    const value = current as { code?: unknown; constraint?: unknown; cause?: unknown };
    if (typeof value.code === "string" && /^[0-9A-Z]{5}$/.test(value.code)) {
      return { databaseCode: value.code,
        ...(typeof value.constraint === "string" && /^[a-z0-9_]{1,100}$/.test(value.constraint) ? { constraint: value.constraint } : {}),
      };
    }
    current = value.cause;
  }
  return { databaseCode: "unknown" };
}
