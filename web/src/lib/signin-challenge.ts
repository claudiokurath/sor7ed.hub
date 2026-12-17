import { parseWhatsAppUrl } from './whatsapp-window';

export type SigninChallenge = {
  id: string;
  token: string;
  proof: string;
  expiresAt: string;
  whatsappUrl: string;
};

/** Resume only a complete, unexpired browser-bound challenge. Never spread storage into an API request. */
export function signinChallenge(value: unknown, now = Date.now()): SigninChallenge | null {
  if (!value || typeof value !== 'object') return null;
  const c = value as Record<string, unknown>;
  if (typeof c.id !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(c.id)
    || typeof c.token !== 'string' || !/^[A-F0-9]{48}$/.test(c.token)
    || typeof c.proof !== 'string' || !/^[a-f0-9]{64}$/.test(c.proof)
    || typeof c.expiresAt !== 'string' || !Number.isFinite(Date.parse(c.expiresAt)) || Date.parse(c.expiresAt) <= now
    || typeof c.whatsappUrl !== 'string') return null;
  try {
    if (parseWhatsAppUrl(c.whatsappUrl).searchParams.get('text') !== `SIGNIN-${c.token}`) return null;
  } catch { return null; }
  return { id: c.id, token: c.token, proof: c.proof, expiresAt: c.expiresAt, whatsappUrl: c.whatsappUrl };
}

export function signinVerification(challenge: SigninChallenge, code: string) {
  return { id: challenge.id, token: challenge.token, proof: challenge.proof, code };
}
