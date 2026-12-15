/** Explicitly scoped to this review branch; never active in production. */
export function isDesignPreview(env: Record<string, string | undefined> = process.env) {
  return env.VERCEL_ENV === 'preview' && env.VERCEL_GIT_COMMIT_REF === 'design/supplied-guide-reference';
}
