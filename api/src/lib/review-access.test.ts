import { createHash } from 'node:crypto';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { reviewAccessConfig, reviewCredentialsMatch, reviewRouteAllowed } from './review-access.js';
beforeEach(() => {
  vi.stubEnv('REVIEW_ACCESS_USER_ID', 'b6ae0029-2e56-4a67-b7c3-0ef47a53fe9e');
  vi.stubEnv('REVIEW_ACCESS_USERNAME', 'app-review');
  vi.stubEnv('REVIEW_ACCESS_PASSWORD_HASH', createHash('sha256').update('fixture-long-random-password').digest('hex'));
});
afterEach(() => vi.unstubAllEnvs());
it('uses exact reviewer credentials and no phone, account email or one-time code', () => {
  expect(reviewCredentialsMatch('app-review', 'fixture-long-random-password')).toBe(true);
  expect(reviewCredentialsMatch('other', 'fixture-long-random-password')).toBe(false);
  expect(reviewCredentialsMatch('app-review', 'wrong')).toBe(false);
  expect(reviewAccessConfig()?.email).toMatch(/@app-review\.invalid$/);
});
it('fails closed for missing or malformed configuration', () => {
  vi.stubEnv('REVIEW_ACCESS_PASSWORD_HASH', '');
  expect(reviewAccessConfig()).toBeNull();
  expect(reviewCredentialsMatch('app-review', '')).toBe(false);
});
it('rotating the reviewer secret changes the session version', () => {
  const previous = reviewAccessConfig()!.version;
  vi.stubEnv('REVIEW_ACCESS_PASSWORD_HASH', 'a'.repeat(64));
  expect(reviewAccessConfig()!.version).not.toBe(previous);
});
it('only allows the consumer library routes; phone linking and publisher routes stay blocked', () => {
  expect(reviewRouteAllowed('POST', '/api/personal-saves')).toBe(true);
  expect(reviewRouteAllowed('DELETE', '/api/account')).toBe(true);
  expect(reviewRouteAllowed('POST', '/api/whatsapp/connect')).toBe(false);
  expect(reviewRouteAllowed('POST', '/api/saves')).toBe(false);
  expect(reviewRouteAllowed('POST', '/api/partner')).toBe(false);
});
