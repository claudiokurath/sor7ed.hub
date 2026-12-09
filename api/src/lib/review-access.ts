import { createHash, timingSafeEqual } from 'node:crypto';

/** Disabled unless all three values are configured. No normal sign-in accepts these credentials. */
export function reviewAccessConfig() {
  const userId = process.env['REVIEW_ACCESS_USER_ID'];
  const username = process.env['REVIEW_ACCESS_USERNAME'];
  const passwordHash = process.env['REVIEW_ACCESS_PASSWORD_HASH'];
  if (!userId || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(userId) ||
      !username || !/^[A-Za-z0-9@._-]{3,100}$/.test(username) || !passwordHash || !/^[a-f0-9]{64}$/.test(passwordHash)) return null;
  return { userId, username, passwordHash,
    email: `${userId}@app-review.invalid`,
    version: createHash('sha256').update(passwordHash).digest('hex'),
  };
}
export function reviewCredentialsMatch(username: string, password: string): boolean {
  const config = reviewAccessConfig();
  if (!config) return false;
  const supplied = createHash('sha256').update(password).digest();
  const matches = timingSafeEqual(supplied, Buffer.from(config.passwordHash, 'hex'));
  return matches && username === config.username;
}

/** Review sessions can only operate their own consumer library. No connecting phones or partner access. */
export function reviewRouteAllowed(method: string, route: string): boolean {
  return (method === 'GET' && ['/api/auth/me', '/api/account', '/api/saves/status/:shortId'].includes(route)) ||
    (method === 'POST' && ['/api/account/profile', '/api/account/name', '/api/personal-saves', '/api/account/items/:shortId/resend'].includes(route)) ||
    (method === 'DELETE' && ['/api/account', '/api/account/items/:shortId'].includes(route));
}
