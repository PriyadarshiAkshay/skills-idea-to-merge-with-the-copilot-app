import assert from 'node:assert/strict';
import test from 'node:test';
import { formatBookmark, generateSlug, loadBookmarks, normalizeUrl } from '../src/lib/bookmarks.ts';

test('normalizes a bare URL and an https URL to the same value', () => {
  assert.equal(normalizeUrl('www.example.com/path'), 'https://www.example.com/path');
  assert.equal(normalizeUrl('https://www.example.com/path'), 'https://www.example.com/path');
});

test('recovers from empty, corrupted, legacy, and non-array storage values', () => {
  for (const value of [
    null,
    '',
    '{corrupted',
    '["https://example.com"]',
    '{"url":"https://example.com","slug":"mona-7fk2"}',
  ]) {
    assert.doesNotThrow(() => loadBookmarks(value));
    assert.deepEqual(loadBookmarks(value), []);
  }
});

test('drops malformed objects while retaining valid saved bookmarks', () => {
  const bookmarks = loadBookmarks(JSON.stringify([
    { url: 'https://www.example.com', slug: 'mona-7fk2' },
    { url: 'javascript:alert(1)', slug: 'mona-1234' },
    { url: 'https://example.com', slug: 'legacy-slug' },
    'not a bookmark',
  ]));

  assert.deepEqual(bookmarks, [
    { url: 'https://www.example.com/', slug: 'mona-7fk2' },
  ]);
});

test('formats a saved bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    'https://www.example.com :: mona-7fk2',
  );
});

test('generates a short base62 slug with the mona prefix', () => {
  assert.equal(generateSlug(() => 0), 'mona-0000');
  assert.match(generateSlug(() => 0.99), /^mona-[0-9A-Za-z]{4}$/);
});
