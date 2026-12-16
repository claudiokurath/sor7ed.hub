import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isDesignPreview } from './design-preview.ts';
test('read-only review activates only for the selected preview branch', () => {
  assert.equal(isDesignPreview({VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'design/supplied-guide-reference'}),true);
});
test('production and unrelated branches retain normal account and save behavior', () => {
  for (const env of [{},{VERCEL_ENV:'production',VERCEL_GIT_COMMIT_REF:'design/supplied-guide-reference'},{VERCEL_ENV:'production',VERCEL_GIT_COMMIT_REF:'main'},{VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'another-feature'}]) assert.equal(isDesignPreview(env),false);
});
