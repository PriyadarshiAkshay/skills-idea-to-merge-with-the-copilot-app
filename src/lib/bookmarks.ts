export interface Bookmark {
  url: string;
  slug: string;
}

const slugPattern = /^mona-[0-9A-Za-z]{4}$/;

export function normalizeUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const candidate = /^https?:/i.test(trimmed)
    ? trimmed
    : trimmed.startsWith('//')
      ? `https:${trimmed}`
      : `https://${trimmed}`;

  try {
    const url = new URL(candidate);
    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function loadBookmarks(rawValue: unknown): Bookmark[] {
  if (typeof rawValue !== 'string' || rawValue.trim() === '') return [];

  try {
    const stored: unknown = JSON.parse(rawValue);
    if (!Array.isArray(stored)) return [];

    return stored.flatMap((item): Bookmark[] => {
      if (typeof item !== 'object' || item === null) return [];

      const { url, slug } = item as Record<string, unknown>;
      if (typeof url !== 'string' || typeof slug !== 'string' || !slugPattern.test(slug)) {
        return [];
      }

      const normalizedUrl = normalizeUrl(url);
      return normalizedUrl ? [{ url: normalizedUrl, slug }] : [];
    });
  } catch {
    return [];
  }
}

export function generateSlug(random: () => number = Math.random): string {
  const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  let suffix = '';

  for (let index = 0; index < 4; index += 1) {
    suffix += alphabet[Math.floor(random() * alphabet.length)];
  }

  return `mona-${suffix}`;
}

export function formatBookmark(bookmark: Bookmark): string {
  return `${bookmark.url} :: ${bookmark.slug}`;
}
