/** Canonical URL helpers. Pure functions (data imports only) so they can be unit-tested. */
import { LOCALIZED_SUBPATHS } from './localizedRouteMeta.ts';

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

/**
 * True when the page exists in every language: the home page and the sub-pages listed in
 * localizedRouteMeta.ts. The path may carry a locale prefix (/es/learn/).
 */
export function isLocalizedPath(path: string): boolean {
  const pure = buildCanonicalUrl(path, 'en').slice(PRODUCTION_DOMAIN.length);
  return pure === '/' || LOCALIZED_SUBPATHS.includes(pure);
}

/**
 * Canonical URL for a page. Pages that exist only in English (typing test, about, ...) point
 * at the English URL instead of claiming to be, say, a Spanish page.
 */
export function canonicalFor(path: string, lang: string): string {
  return buildCanonicalUrl(path, isLocalizedPath(path) ? lang : 'en');
}

/** [hreflang, href] pairs: all languages for localized pages, English plus x-default for the rest. */
export function hreflangAlternates(path: string): [string, string][] {
  const en = buildCanonicalUrl(path, 'en');
  if (!isLocalizedPath(path)) return [['x-default', en], ['en', en]];
  return [['x-default', en], ...HREFLANG_LOCALES.map((l): [string, string] => [l, buildCanonicalUrl(path, l)])];
}
