import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createLibraryStore,
  initialState,
  parseBackup,
  webAddress,
} from '../lib/library-store.ts';
const link = (id) => ({
  id,
  title: id,
  url: 'https://example.org/page',
  note: '',
  createdAt: '2026-12-10T10:00:00.000Z',
  favorite: false,
});
function fixture(raw = JSON.stringify(initialState())) {
  let disk = raw,
    fail = false,
    published = initialState(),
    error = '',
    writes = 0;
  const store = createLibraryStore(
    {
      getItem: async () => disk,
      setItem: async (_key, value) => {
        writes++;
        if (fail) throw new Error('QuotaExceededError');
        disk = value;
      },
    },
    (state) => {
      published = state;
    },
    (message) => {
      error = message;
    },
  );
  return {
    store,
    disk: () => disk,
    published: () => published,
    error: () => error,
    writes: () => writes,
    fail: (value) => {
      fail = value;
    },
  };
}
test('failed writes do not publish success or change saved data, then retry succeeds', async () => {
  const f = fixture();
  await f.store.load();
  const before = f.disk();
  f.fail(true);
  assert.equal(
    await f.store.mutate((state) => ({ ...state, links: [link('a')] })),
    false,
  );
  assert.equal(f.disk(), before);
  assert.deepEqual(f.published().links, []);
  assert.match(f.error(), /Could not save/);
  f.fail(false);
  assert.equal(
    await f.store.mutate((state) => ({ ...state, links: [link('a')] })),
    true,
  );
  assert.equal(f.published().links.length, 1);
  assert.equal(f.store.original(), f.disk());
  f.fail(true);
  assert.equal(await f.store.mutate(s => ({ ...s, links: [] })), false);
  assert.equal(f.store.original(), f.disk());
});
test('edit, favourite, delete, sort, restore and clear failures all preserve the durable library', async () => {
  const state = { ...initialState(), links: [link('a')] };
  const f = fixture(JSON.stringify(state));
  await f.store.load();
  f.fail(true);
  const changes = [
    (s) => ({ ...s, links: s.links.map((l) => ({ ...l, title: 'edit' })) }),
    (s) => ({ ...s, links: s.links.map((l) => ({ ...l, favorite: true })) }),
    (s) => ({ ...s, links: [] }),
    (s) => ({ ...s, settings: { sortOrder: 'oldest' } }),
    (s) => ({ ...s, links: [link('restored')] }),
    (s) => ({ ...s, links: [] }),
  ];
  for (const change of changes) {
    assert.equal(await f.store.mutate(change), false);
    assert.deepEqual(f.published(), state);
    assert.deepEqual(JSON.parse(f.disk()), state);
  }
});
test('queued edits use the latest durable state rather than stale rendered closures', async () => {
  const f = fixture();
  await f.store.load();
  await Promise.all(
    ['a', 'b', 'c'].map((id) =>
      f.store.mutate((s) => ({ ...s, links: [...s.links, link(id)] })),
    ),
  );
  assert.deepEqual(
    f.published().links.map((l) => l.id),
    ['a', 'b', 'c'],
  );
});
test('malformed and partially invalid libraries remain untouched until explicit recovery', async () => {
  for (const raw of [
    '{bad',
    'null',
    JSON.stringify({ ...initialState(), links: [link('a'), { id: 'broken' }] }),
  ]) {
    const f = fixture(raw);
    await f.store.load();
    assert.match(f.error(), /left untouched/);
    assert.equal(
      await f.store.mutate((s) => ({ ...s, links: [link('new')] })),
      false,
    );
    assert.equal(f.disk(), raw);
    assert.equal(f.writes(), 0);
    assert.equal(f.store.original(), raw);
    assert.equal(await f.store.mutate(() => initialState(), true), true);
  }
});
test('read failures block writes so an unavailable library is not overwritten', async () => {
  let writes = 0;
  const store = createLibraryStore(
    {
      getItem: async () => {
        throw Error();
      },
      setItem: async () => {
        writes++;
      },
    },
    () => {},
    () => {},
  );
  await store.load();
  assert.equal(await store.mutate(() => initialState()), false);
  assert.equal(writes, 0);
});
test('restore preview and restore share full validation including IDs and destination URLs', () => {
  assert.equal(
    parseBackup(JSON.stringify({ version: 1, links: [link('a')] })).links
      .length,
    1,
  );
  for (const links of [
    [{ id: 'broken' }],
    [link('a'), link('a')],
    [{ ...link('a'), url: 'javascript:alert(1)' }],
  ]) {
    assert.throws(() => parseBackup(JSON.stringify({ version: 1, links })));
  }
});
test('address validation rejects whitespace, credentials and unsafe schemes consistently', () => {
  for (const raw of [
    'not a url',
    'https://not%20a%20url/',
    'javascript:alert(1)',
    'https://user:pass@example.org',
    '',
  ])
    assert.throws(() => webAddress(raw));
  for (const raw of [
    'example.org/page',
    'https://example.org/?q=two%20words',
    'http://localhost:3000/path',
  ])
    assert.ok(webAddress(raw));
});
