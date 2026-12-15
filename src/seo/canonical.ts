/** Canonical URL helpers. Pure functions with no app imports so they can be unit-tested. */

export const PRODUCTION_DOMAIN = 'https://typingbull.com';

/**
 * Normalizes a pathname into a consistent canonical path with a trailing slash.
 */
export function normalizeCanonicalPath(rawPath: string): string {
  // Strip query and hash
  const clean = rawPath.split('?')[0].split('#')[0].trim();
  if (!clean || clean === '/') return '/';
  return clean.endsWith('/') ? clean : `${clean}/`;
}

/**
 * Builds the canonical URL for a given path and optional locale.
 */
export function buildCanonicalUrl(path: string, lang: string = 'en'): string {
  const normalized = normalizeCanonicalPath(path);
  if (normalized === '/') {
    return lang === 'en' ? `${PRODUCTION_DOMAIN}/` : `${PRODUCTION_DOMAIN}/${lang}/`;
  }

  // Check if path already starts with a locale
  const segments = normalized.split('/').filter(Boolean);
  const supportedLocales: string[] = ['en', 'es', 'fr', 'de', 'pt', 'it', 'ja', 'ko', 'hi'];

  let pureSubpath = normalized;
  if (segments.length > 0 && supportedLocales.includes(segments[0])) {
    pureSubpath = '/' + segments.slice(1).join('/') + (segments.length > 1 ? '/' : '');
  }

  // A locale-only path (e.g. "/es/") is that language's home page, not the English one.
  if (pureSubpath === '/') {
    return lang === 'en' ? `${PRODUCTION_DOMAIN}/` : `${PRODUCTION_DOMAIN}/${lang}/`;
  }
  if (lang === 'en') {
    return `${PRODUCTION_DOMAIN}${pureSubpath}`;
  }

  return `${PRODUCTION_DOMAIN}/${lang}${pureSubpath}`;
}

const HREFLANG_LOCALES = ['en', 'es', 'fr', 'de', 'pt', 'it', 'ja', 'ko', 'hi'];

/** True when the path (with or without a locale prefix) is a home page. */
export function isHomePath(path: string): boolean {
  return buildCanonicalUrl(path, 'en') === `${PRODUCTION_DOMAIN}/`;
}

/**
 * Canonical URL for a page. Only the home page is translated; every other page exists in English
 * only, so /es/learn/ and friends point at the English URL instead of claiming to be Spanish pages.
 */
export function canonicalFor(path: string, lang: string): string {
  return buildCanonicalUrl(path, isHomePath(path) ? lang : 'en');
}

/** [hreflang, href] pairs: all languages for the home page, English plus x-default for the rest. */
export function hreflangAlternates(path: string): [string, string][] {
  const en = buildCanonicalUrl(path, 'en');
  if (!isHomePath(path)) return [['x-default', en], ['en', en]];
  return [['x-default', en], ...HREFLANG_LOCALES.map((l): [string, string] => [l, buildCanonicalUrl(path, l)])];
}
