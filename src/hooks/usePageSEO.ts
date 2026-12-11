import { useEffect } from 'react';
import type { SupportedLocale } from '../i18n/ui';
import { PRODUCTION_DOMAIN, normalizeCanonicalPath, buildCanonicalUrl } from '../seo/canonical';
import { SEO_DATA_BY_LANG } from '../seo/localizedMeta';

export type { LocalizedSEOMetadata } from '../seo/localizedMeta';
export { SEO_DATA_BY_LANG } from '../seo/localizedMeta';

export const HREFLANG_CONFIG: { lang: string; href: string }[] = [
  { lang: 'x-default', href: 'https://typingbull.com/' },
  { lang: 'en', href: 'https://typingbull.com/' },
  { lang: 'en-US', href: 'https://typingbull.com/' },
  { lang: 'en-GB', href: 'https://typingbull.com/' },
  { lang: 'es', href: 'https://typingbull.com/es/' },
  { lang: 'es-ES', href: 'https://typingbull.com/es/' },
  { lang: 'es-MX', href: 'https://typingbull.com/es/' },
  { lang: 'fr', href: 'https://typingbull.com/fr/' },
  { lang: 'fr-FR', href: 'https://typingbull.com/fr/' },
  { lang: 'de', href: 'https://typingbull.com/de/' },
  { lang: 'de-DE', href: 'https://typingbull.com/de/' },
  { lang: 'pt', href: 'https://typingbull.com/pt/' },
  { lang: 'pt-BR', href: 'https://typingbull.com/pt/' },
  { lang: 'it', href: 'https://typingbull.com/it/' },
  { lang: 'it-IT', href: 'https://typingbull.com/it/' },
  { lang: 'ja', href: 'https://typingbull.com/ja/' },
  { lang: 'ja-JP', href: 'https://typingbull.com/ja/' },
  { lang: 'ko', href: 'https://typingbull.com/ko/' },
  { lang: 'ko-KR', href: 'https://typingbull.com/ko/' },
  { lang: 'hi', href: 'https://typingbull.com/hi/' },
  { lang: 'hi-IN', href: 'https://typingbull.com/hi/' },
];

export interface PageSEOOptions {
  lang?: SupportedLocale;
  title?: string;
  description?: string;
  keywords?: string;
  canonicalPath?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  noindex?: boolean;
  includeFaqSchema?: boolean;
}

export { normalizeCanonicalPath, buildCanonicalUrl };

/**
 * Custom React hook to dynamically update document title, description,
 * keywords, Open Graph, Twitter metadata, canonical link, hreflang tags,
 * and robots directives according to active route and locale.
 */
export function usePageSEO(optionsOrLang: SupportedLocale | PageSEOOptions = 'en'): void {
  const options: PageSEOOptions =
    typeof optionsOrLang === 'string' ? { lang: optionsOrLang } : optionsOrLang;

  const lang: SupportedLocale = options.lang || 'en';

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const currentPath =
      options.canonicalPath || (typeof window !== 'undefined' ? window.location.pathname : '/');
    const searchParams =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();

    // Check if this is an ephemeral/private state (e.g. room codes) or explicitly marked noindex
    const hasRoomCode = searchParams.has('code') || searchParams.has('room');
    const isNoIndex = Boolean(options.noindex || hasRoomCode);

    const baseSEO = SEO_DATA_BY_LANG[lang] || SEO_DATA_BY_LANG.en;
    const title = options.title || baseSEO.title;
    const description = options.description || baseSEO.description;
    const ogTitle = options.ogTitle || options.title || baseSEO.ogTitle;
    const ogDescription = options.ogDescription || options.description || baseSEO.ogDescription;
    const ogImage = options.ogImage || `${PRODUCTION_DOMAIN}/assets/og-image.png`;

    // 1. Page Title
    document.title = title;

    // Helper to safely upsert meta tag
    const setMetaTag = (attrName: 'name' | 'property', attrValue: string, content: string) => {
      let meta = document.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attrName, attrValue);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    // 2. Standard Meta Tags
    setMetaTag('name', 'description', description);
    if (options.keywords) {
      setMetaTag('name', 'keywords', options.keywords);
    } else {
      // Remove any keyword tag to prevent spam flags unless specifically provided
      const existingKw = document.querySelector('meta[name="keywords"]');
      if (existingKw) existingKw.remove();
    }

    // 3. Robots Meta Tag (Enforce noindex on temporary rooms or designated pages)
    if (isNoIndex) {
      setMetaTag('name', 'robots', 'noindex, nofollow');
    } else {
      setMetaTag('name', 'robots', 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1');
    }

    // 4. Canonical URL
    const canonicalUrl = buildCanonicalUrl(currentPath, lang);
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    // 5. Open Graph Tags
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:site_name', 'TypingBull');
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:title', ogTitle);
    setMetaTag('property', 'og:description', ogDescription);
    setMetaTag('property', 'og:image', ogImage);
    setMetaTag('property', 'og:locale', baseSEO.locale);

    // 6. Twitter Card Tags
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:site', '@typingbull');
    setMetaTag('name', 'twitter:title', ogTitle);
    setMetaTag('name', 'twitter:description', ogDescription);
    setMetaTag('name', 'twitter:image', ogImage);

    // 7. HTML lang attribute
    document.documentElement.lang = lang;

    // 8. Dynamic Hreflang Alternates mapped to this specific subpage
    if (!isNoIndex) {
      const locales: { langCode: string; hreflang: string }[] = [
        { langCode: 'en', hreflang: 'x-default' },
        { langCode: 'en', hreflang: 'en' },
        { langCode: 'es', hreflang: 'es' },
        { langCode: 'fr', hreflang: 'fr' },
        { langCode: 'de', hreflang: 'de' },
        { langCode: 'pt', hreflang: 'pt' },
        { langCode: 'it', hreflang: 'it' },
        { langCode: 'ja', hreflang: 'ja' },
        { langCode: 'ko', hreflang: 'ko' },
        { langCode: 'hi', hreflang: 'hi' },
      ];

      locales.forEach(({ langCode, hreflang }) => {
        let link = document.querySelector(`link[rel="alternate"][hreflang="${hreflang}"]`) as HTMLLinkElement | null;
        if (!link) {
          link = document.createElement('link');
          link.setAttribute('rel', 'alternate');
          link.setAttribute('hreflang', hreflang);
          document.head.appendChild(link);
        }
        link.setAttribute('href', buildCanonicalUrl(currentPath, langCode as SupportedLocale));
      });
    }

    // 9. FAQ Schema (FAQPage JSON-LD) — strictly Homepage only
    const isHomepage = normalizeCanonicalPath(currentPath) === '/';
    const shouldIncludeFaq = options.includeFaqSchema ?? isHomepage;

    let cancelled = false;
    const faqScript = document.getElementById('faq-schema-jsonld') as HTMLScriptElement | null;
    if (shouldIncludeFaq && !isNoIndex) {
      // The FAQ dictionary is large, so it is loaded on demand instead of sitting in the main bundle.
      // (The prerendered HTML already contains the same schema for crawlers.)
      void import('../i18n/faqData').then(({ getLocalizedFaqData }) => {
        if (cancelled) return;
        const faqSchema = {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: getLocalizedFaqData(lang).map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: { '@type': 'Answer', text: item.answer },
          })),
        };
        let el = document.getElementById('faq-schema-jsonld') as HTMLScriptElement | null;
        if (!el) {
          el = document.createElement('script');
          el.id = 'faq-schema-jsonld';
          el.type = 'application/ld+json';
          document.head.appendChild(el);
        }
        el.textContent = JSON.stringify(faqSchema, null, 2);
      });
    } else if (faqScript) {
      faqScript.remove();
    }

    return () => {
      cancelled = true;
    };
  }, [
    lang,
    options.canonicalPath,
    options.title,
    options.description,
    options.ogTitle,
    options.ogDescription,
    options.ogImage,
    options.noindex,
    options.includeFaqSchema,
    options.keywords,
  ]);
}

export default usePageSEO;
