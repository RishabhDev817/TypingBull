/**
 * Post-build SEO step: bakes per-route metadata into static HTML and writes the sitemap.
 *
 * The app is a client-rendered SPA, so without this every URL would ship the home page's
 * <head>. Crawlers that do not execute JavaScript (and every link-preview bot) would then
 * see the wrong title, description, canonical and Open Graph data on every page.
 *
 * What it writes into dist/:
 *   /index.html, /<lang>/index.html       home page in all 9 languages (localized meta + FAQ schema)
 *   /learn/ /play/ /practice/ ...         one HTML file per indexable route
 *   /<lang>/learn/ /<lang>/play/ ...      translated sub-pages (src/seo/localizedRouteMeta.ts)
 *   /_redirects                           public/_redirects plus rewrites for English-only pages under /<lang>/
 *   /404.html                             noindex page, served with a real 404 status by Cloudflare Pages
 *   /sitemap.xml                          all indexable URLs, with hreflang clusters for translated pages
 *
 * Metadata comes from the same modules the app uses (src/seo/routeMeta.ts, usePageSEO.ts,
 * faqData.ts) so the static and client-side values cannot drift apart.
 */
import { createServer } from 'vite';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const ORIGIN = 'https://typingbull.com';
const LOCALES = ['en', 'es', 'fr', 'de', 'pt', 'it', 'ja', 'ko', 'hi'];
const OG_LOCALE = { en: 'en_US', es: 'es_ES', fr: 'fr_FR', de: 'de_DE', pt: 'pt_BR', it: 'it_IT', ja: 'ja_JP', ko: 'ko_KR', hi: 'hi_IN' };

if (!existsSync(resolve(dist, 'index.html'))) {
  console.error('prerender-seo: dist/index.html not found. Run `vite build` first.');
  process.exit(1);
}

const vite = await createServer({
  root,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false },
});

try {
  const { ROUTE_META } = await vite.ssrLoadModule('/src/seo/routeMeta.ts');
  const { SEO_DATA_BY_LANG } = await vite.ssrLoadModule('/src/hooks/usePageSEO.ts');
  const { getLocalizedFaqData } = await vite.ssrLoadModule('/src/i18n/faqData.ts');
  const { LOCALIZED_PATHS, routeMetaFor } = await vite.ssrLoadModule('/src/seo/localizedRouteMeta.ts');
  const { TYPING_TEST_FAQ, AVERAGE_SPEED_FAQ } = await vite.ssrLoadModule('/src/seo/pageFaqs.ts');
  const { HOME_SEO_CONTENT } = await vite.ssrLoadModule('/src/seo/homeContent.ts');
  const { LANGUAGES } = await vite.ssrLoadModule('/src/i18n/ui.ts');
  const { PAGE_GUIDES } = await vite.ssrLoadModule('/src/seo/pageGuides.ts');
  const { guideFor } = await vite.ssrLoadModule('/src/seo/pageGuidesI18n/index.ts');
  const { speedPagesText } = await vite.ssrLoadModule('/src/i18n/speedPages/index.ts');
  const { ARTICLES, articlePath } = await vite.ssrLoadModule('/src/seo/articles.ts');
  const { ARTICLES_INDEX } = await vite.ssrLoadModule('/src/seo/articlesIndex.ts');
  // Static footer links: the React footer and language switcher only exist after JS runs,
  // so without these the pages below are reachable only through the sitemap.
  const FOOTER_LINKS = [['/articles/', 'Articles'], ['/about/', 'About'], ['/contact/', 'Contact'], ['/privacy/', 'Privacy'], ['/terms/', 'Terms']];

  const template = readFileSync(resolve(dist, 'index.html'), 'utf8');
  if (!template.includes('<div id="root"></div>')) {
    throw new Error('dist/index.html was already pre-rendered. Run the full `npm run build`, not this script alone.');
  }
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const url = (lang, path) => `${ORIGIN}${lang === 'en' ? '' : `/${lang}`}${path}`;

  const setMeta = (html, attr, name, value) => {
    const re = new RegExp(`(<meta ${attr}="${name}" content=")[^"]*(")`);
    if (!re.test(html)) throw new Error(`template is missing <meta ${attr}="${name}">`);
    return html.replace(re, `$1${esc(value)}$2`);
  };

  const stripAlternates = (html) =>
    html.replace(/[ \t]*<link rel="alternate" hreflang="[^"]*" href="[^"]*" \/>\n/g, '')
        .replace(/[ \t]*<meta property="og:locale:alternate" content="[^"]*" \/>\n/g, '');

  const jsonLd = (obj, id) =>
    `<script type="application/ld+json"${id ? ` id="${id}"` : ''}>\n${JSON.stringify(obj, null, 2).replace(/</g, '\\u003c')}\n    </script>`;

  const removeJsonLd = (html, test) =>
    html.replace(/[ \t]*<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\n?/g, (m) => (test(m) ? '' : m));

  const SHELL_STYLE = `<style>.seo-shell{min-height:100vh;box-sizing:border-box;padding:48px max(20px,calc((100% - 760px) / 2));font-family:Nunito,system-ui,sans-serif;line-height:1.6;background:#0b1020;color:#e5e7eb}.seo-shell h1{font-size:2rem;line-height:1.2}.seo-shell a{color:#f0922e}.seo-shell ul{display:flex;flex-wrap:wrap;gap:8px 20px;padding:0;list-style:none}[data-theme=light] .seo-shell{background:#f8fafc;color:#1f2937}[data-theme=light] .seo-shell a{color:#b45309}</style>`;
  const shellFooter = () => `<footer>
          <nav aria-label="Site"><ul>${FOOTER_LINKS.map(([href, label]) => `<li><a href="${ORIGIN}${href}">${label}</a></li>`).join('')}</ul></nav>
          <nav aria-label="Languages"><ul>${LOCALES.map((l) => `<li><a href="${url(l, '/')}" hreflang="${l}" lang="${l}">${esc(LANGUAGES[l].nativeName)}</a></li>`).join('')}</ul></nav>
        </footer>`;

  /** Builds one static page from the shared template. */
  // selfOnly: a page that exists in one language only (articles). `path` then already carries any /xx/ prefix.
  function render({ lang, path, title, description, ogTitle, ogDescription, h1, intro, sections = [], faq = [], faqHeading = 'FAQ', links, home, localized = home, selfOnly, noindex, extraJsonLd = [] }) {
    const canonical = noindex ? null : selfOnly ? `${ORIGIN}${path}` : url(lang, path);
    let html = template;
    html = html.replace(/<html lang="[^"]*"/, `<html lang="${lang}"`);
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
    html = setMeta(html, 'name', 'description', description);
    html = setMeta(html, 'property', 'og:title', ogTitle || title);
    html = setMeta(html, 'property', 'og:description', ogDescription || description);
    html = setMeta(html, 'property', 'og:locale', OG_LOCALE[lang]);
    html = setMeta(html, 'name', 'twitter:title', ogTitle || title);
    html = setMeta(html, 'name', 'twitter:description', ogDescription || description);
    if (noindex) html = setMeta(html, 'name', 'robots', 'noindex, nofollow');

    html = stripAlternates(html);
    html = html.replace(/[ \t]*<!-- Hreflang SEO Alternates[^>]*-->\n/, '');
    if (canonical) {
      html = html.replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${canonical}" />`);
      html = setMeta(html, 'property', 'og:url', canonical);
      // hreflang: translated pages list every language; English-only pages list just English.
      const alts = localized
        ? [['x-default', url('en', path)], ...LOCALES.map((l) => [l, url(l, path)])]
        : selfOnly && lang !== 'en' ? [[lang, canonical]] : [['x-default', canonical], ['en', canonical]];
      const altHtml = alts.map(([h, href]) => `    <link rel="alternate" hreflang="${h}" href="${href}" />`).join('\n');
      html = html.replace(/(<link rel="canonical"[^>]*\/>\n)/, `$1${altHtml}\n`);
    } else {
      html = html.replace(/[ \t]*<link rel="canonical"[^>]*\/>\n/, '');
      html = html.replace(/[ \t]*<meta property="og:url"[^>]*\/>\n/, '');
    }
    if (localized) {
      // locale alternates for Open Graph
      const alt = LOCALES.filter((l) => l !== lang).map((l) => `    <meta property="og:locale:alternate" content="${OG_LOCALE[l]}" />`).join('\n');
      html = html.replace(/(<meta property="og:locale" content="[^"]*" \/>\n)/, `$1${alt}\n`);
    }

    // Structured data: the template carries the home-page set. Keep what applies.
    if (home) {
      const faq = getLocalizedFaqData(lang).map((i) => ({
        '@type': 'Question', name: i.question, acceptedAnswer: { '@type': 'Answer', text: i.answer },
      }));
      html = html.replace(
        /<script type="application\/ld\+json" id="faq-schema-jsonld">[\s\S]*?<\/script>/,
        jsonLd({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq }, 'faq-schema-jsonld'),
      );
      html = html.replace(/("description": ")[^"]*(")/, `$1${esc(description).replace(/&quot;/g, '\\"')}$2`);
      html = html.replace(/("url": "https:\/\/typingbull.com\/",\n\s+"applicationCategory")/, `"url": "${canonical}",\n      "applicationCategory"`);
    } else {
      html = removeJsonLd(html, (m) => /FAQPage|WebApplication/.test(m));
    }
    for (const obj of extraJsonLd) {
      html = html.replace('</head>', `    ${jsonLd(obj)}\n  </head>`);
    }

    // Crawlable content inside #root: real, visible HTML (not <noscript>, which search engines
    // give little weight). Users see it until React mounts; createRoot then replaces it.
    const linkHtml = links.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join('');
    const sectionHtml = sections.map((x) => `<h2>${esc(x.h2)}</h2>${(x.paragraphs || [x.text]).map((p) => `<p>${esc(p)}</p>`).join('')}`).join('');
    const faqHtml = faq.length
      ? `<h2>${esc(faqHeading)}</h2>${faq.map((i) => `<h3>${esc(i.question)}</h3><p>${esc(i.answer)}</p>`).join('')}`
      : '';
    const body = `<div id="root">
      <main class="seo-shell">
        <h1>${esc(h1)}</h1>
        <p>${esc(intro)}</p>
        <nav aria-label="TypingBull"><ul>${linkHtml}</ul></nav>
        ${sectionHtml}${faqHtml}
        ${shellFooter()}
      </main>
    </div>`;
    html = html.replace('</head>', `    ${SHELL_STYLE}\n  </head>`);
    html = html.replace('<div id="root"></div>', body);
    return html;
  }

  const write = (relPath, html) => {
    const file = resolve(dist, relPath);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
  };

  const LINK_PATHS = {
    learn: '/learn/', typingTest: '/typing-test/', averageTypingSpeed: '/average-typing-speed/', practice: '/practice/',
    play: '/play/', practiceGround: '/practice-ground/', classroom: '/classroom/', guidelines: '/guidelines/',
  };
  const navLinks = (lang) =>
    Object.entries(LINK_PATHS).map(([key, path]) => [url(lang, path), HOME_SEO_CONTENT[lang].links[key]]);

  // ---- Home page, one per language ----
  for (const lang of LOCALES) {
    const seo = SEO_DATA_BY_LANG[lang];
    const content = HOME_SEO_CONTENT[lang];
    write(lang === 'en' ? 'index.html' : `${lang}/index.html`, render({
      lang, path: '/', title: seo.title, description: seo.description,
      ogTitle: seo.ogTitle, ogDescription: seo.ogDescription,
      h1: content.h1, intro: content.intro, sections: content.sections,
      faq: getLocalizedFaqData(lang).slice(0, 6), faqHeading: content.faqHeading,
      links: navLinks(lang), home: true,
    }));
  }

  // ---- Sub-pages (English) ----
  const crumbs = (name, path, lang = 'en') => ({
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'TypingBull', item: url(lang, '/') },
      { '@type': 'ListItem', position: 2, name, item: url(lang, path) },
    ],
  });
  const faqSchema = (items) => ({
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: items.map((i) => ({ '@type': 'Question', name: i.question, acceptedAnswer: { '@type': 'Answer', text: i.answer } })),
  });
  const pages = [
    { ...ROUTE_META.learn, crumb: 'Learn', guide: PAGE_GUIDES.learn },
    { ...ROUTE_META.play, crumb: 'Games', guide: PAGE_GUIDES.play },
    { ...ROUTE_META.practiceGround, crumb: 'Practice Ground', guide: PAGE_GUIDES.practiceGround },
    { ...ROUTE_META.practice, crumb: 'Practice', guide: PAGE_GUIDES.practice },
    { ...ROUTE_META.guidelines, crumb: 'Guidelines', guide: PAGE_GUIDES.guidelines },
    { ...ROUTE_META.typingTest, crumb: 'Typing test', faq: TYPING_TEST_FAQ },
    { ...ROUTE_META.averageTypingSpeed, crumb: 'Average typing speed', faq: AVERAGE_SPEED_FAQ },
    { ...ROUTE_META.classroom, crumb: 'Classroom' },
  ];
  const localizedKeyByPath = Object.fromEntries(Object.entries(LOCALIZED_PATHS).map(([k, p]) => [p, k]));
  for (const p of pages) {
    const faq = p.faq || p.guide?.faq;
    write(`${p.path.slice(1)}index.html`, render({
      lang: 'en', path: p.path, title: p.title, description: p.description,
      h1: p.h1, intro: p.intro, links: navLinks('en'), sections: p.guide?.sections || [],
      faq: faq || [], faqHeading: p.guide?.faqHeading || 'Frequently asked questions',
      localized: Boolean(localizedKeyByPath[p.path]),
      extraJsonLd: [crumbs(p.crumb, p.path), ...(faq ? [faqSchema(faq)] : [])],
    }));
  }

  // ---- Translated sub-pages: /<lang>/learn/ etc. ----
  // Translated pages carry their guide text and FAQ too (typing test, average speed, guide pages).
  const speedBody = (key, lang) => {
    const t = speedPagesText(lang);
    if (key === 'typingTest') {
      return { sections: [{ h2: t.test.howH2, text: t.test.howP1 }, { h2: t.test.tipsH2, text: t.test.tips.join(' ') }], faq: t.test.faq, faqHeading: t.test.faqH2 };
    }
    if (key === 'averageTypingSpeed') {
      const bands = Object.values(t.bands).map((b) => `${b.label}: ${b.blurb}`).join(' ');
      const raise = t.speed.raise.map((r) => `${r.before}${r.link ? r.link.text : ''}${r.after || ''}`).join(' ');
      return { sections: [{ h2: t.speed.bandsH2, text: bands }, { h2: t.speed.raiseH2, text: raise }], faq: t.speed.faq, faqHeading: t.speed.faqH2 };
    }
    if (key in PAGE_GUIDES) {
      const g = guideFor(key, lang);
      return { sections: g.sections, faq: g.faq, faqHeading: g.faqHeading };
    }
    return {};
  };
  let translatedCount = 0;
  for (const [key, path] of Object.entries(LOCALIZED_PATHS)) {
    for (const lang of LOCALES.filter((l) => l !== 'en')) {
      const m = routeMetaFor(key, lang);
      const body = speedBody(key, lang);
      write(`${lang}${path}index.html`, render({
        lang, path, title: m.title, description: m.description, h1: m.h1, intro: m.intro,
        links: navLinks(lang), localized: true, ...body,
        extraJsonLd: [crumbs(m.crumb, path, lang), ...(body.faq ? [faqSchema(body.faq)] : [])],
      }));
      translatedCount++;
    }
  }

  // ---- _redirects: English-only pages under /<lang>/ go to the noindex app shell ----
  // Generated so the list follows LOCALES and LOCALIZED_PATHS. Translated pages are not listed,
  // so their static files above are served; anything else under /<lang>/ is a 404.
  const englishOnly = ['roadmap', 'about', 'contact', 'privacy', 'terms', 'guide'];
  const appRoutes = ['learn', 'classroom', 'practice', 'play', 'practice-ground'];
  const localeRules = LOCALES.filter((l) => l !== 'en').flatMap((l) => [
    ...englishOnly.flatMap((p) => [`/${l}/${p} /app-shell/ 200`, `/${l}/${p}/ /app-shell/ 200`]),
    ...appRoutes.flatMap((p) => [`/${l}/${p}/:a /app-shell/ 200`, `/${l}/${p}/:a/ /app-shell/ 200`]),
  ]);
  writeFileSync(resolve(dist, '_redirects'), `${readFileSync(resolve(root, 'public/_redirects'), 'utf8').trimEnd()}\n\n# Generated by scripts/prerender-seo.mjs\n${localeRules.join('\n')}\n`);

  // ---- App shell for client-only routes (lessons, classroom join/create, roadmap, /xx/<page>/) ----
  // public/_redirects rewrites those URLs here. Before this they got the home HTML, whose canonical
  // says "/", so Google saw them as copies of the home page. None of them is meant to be indexed.
  write('app-shell/index.html', render({
    lang: 'en', path: '/', noindex: true,
    title: 'TypingBull: Free Typing Practice',
    description: 'Free touch-typing lessons, typing tests, games and live classrooms.',
    h1: 'TypingBull', intro: 'Loading TypingBull. If nothing appears, enable JavaScript or start from one of these pages.',
    links: navLinks('en'),
  }));

  // ---- 404 (Cloudflare Pages serves this with a real 404 status) ----
  write('404.html', render({
    lang: 'en', path: '/404', noindex: true,
    title: '404: Page Not Found | TypingBull',
    description: "The page you're looking for doesn't exist or has moved.",
    h1: 'Page not found', intro: 'That page does not exist or has moved. Try one of these instead.',
    links: navLinks('en'),
  }));

  // ---- Static info pages (about, contact, terms): their own Vite entries ship the fallback text
  // inside <noscript>, which crawlers that skip JavaScript give little weight. Show it as real HTML
  // with the shared links; React replaces #root on mount. Privacy stays as is until its copy is reviewed.
  for (const page of ['about', 'contact', 'terms']) {
    const file = resolve(dist, page, 'index.html');
    let html = readFileSync(file, 'utf8');
    // Look inside #root only: <head> has its own <noscript> for the font stylesheet
    const m = html.slice(html.indexOf('id="root"')).match(/<noscript>\s*([\s\S]*?)\s*<\/noscript>/);
    if (!m || !m[1].includes('<h1')) throw new Error(`${page}/index.html: fallback <noscript> block not found`);
    const homeLink = `<nav aria-label="TypingBull"><ul><li><a href="${ORIGIN}/">TypingBull home</a></li>${navLinks('en').map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join('')}</ul></nav>`;
    html = html.replace(m[0], `<main class="seo-shell">\n        ${m[1]}\n        ${homeLink}\n        ${shellFooter()}\n      </main>`);
    html = html.replace('</head>', `    ${SHELL_STYLE}\n  </head>`);
    writeFileSync(file, html);
  }

  // ---- Articles: /articles/ and one page per article (single language each) ----
  const articleHref = (a, path) => (path.startsWith('/articles/') ? `${ORIGIN}${path}` : url(a.lang, path));
  for (const a of ARTICLES) {
    const path = articlePath(a);
    const pageUrl = `${ORIGIN}${path}`;
    write(`${path.slice(1)}index.html`, render({
      lang: a.lang, path, selfOnly: true, title: `${a.title} | TypingBull`, description: a.description,
      h1: a.h1, intro: a.intro, sections: a.sections, faq: a.faq,
      faqHeading: a.lang === 'ja' ? 'よくある質問' : 'Frequently asked questions',
      links: a.related.map(([p, label]) => [articleHref(a, p), label]),
      extraJsonLd: [
        {
          '@context': 'https://schema.org', '@type': 'Article', headline: a.h1, description: a.description,
          inLanguage: a.lang, datePublished: a.datePublished, dateModified: a.datePublished,
          mainEntityOfPage: pageUrl, image: `${ORIGIN}/assets/og-image.png`,
          author: { '@type': 'Organization', name: 'TypingBull', url: `${ORIGIN}/` },
          publisher: { '@type': 'Organization', name: 'TypingBull', logo: { '@type': 'ImageObject', url: `${ORIGIN}/typingbull-logo-512.png` } },
        },
        {
          '@context': 'https://schema.org', '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'TypingBull', item: `${ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Articles', item: `${ORIGIN}/articles/` },
            { '@type': 'ListItem', position: 3, name: a.h1, item: pageUrl },
          ],
        },
        faqSchema(a.faq),
      ],
    }));
  }
  write('articles/index.html', render({
    lang: 'en', path: '/articles/', selfOnly: true, title: ARTICLES_INDEX.title, description: ARTICLES_INDEX.description,
    h1: ARTICLES_INDEX.h1, intro: ARTICLES_INDEX.intro,
    links: ARTICLES.map((a) => [`${ORIGIN}${articlePath(a)}`, a.h1]),
    extraJsonLd: [crumbs('Articles', '/articles/')],
  }));

  // ---- Sitemap ----
  const lastmodFor = (...files) => {
    try {
      const out = execSync(`git log -1 --format=%cs -- ${files.join(' ')}`, { cwd: root }).toString().trim();
      return out || new Date().toISOString().slice(0, 10);
    } catch { return new Date().toISOString().slice(0, 10); }
  };
  const entries = [];
  const homeMod = lastmodFor('src/pages/DashboardPage.tsx', 'src/hooks/usePageSEO.ts', 'index.html');
  for (const lang of LOCALES) {
    const alts = [['x-default', url('en', '/')], ...LOCALES.map((l) => [l, url(l, '/')])]
      .map(([h, href]) => `    <xhtml:link rel="alternate" hreflang="${h}" href="${href}"/>`).join('\n');
    entries.push(`  <url>\n    <loc>${url(lang, '/')}</loc>\n    <lastmod>${homeMod}</lastmod>\n${alts}\n  </url>`);
  }
  const sitePages = [
    ['/practice-ground/', 'src/pages/PlayPage.tsx'], ['/play/', 'src/pages/PlayPage.tsx'],
    ['/typing-test/', 'src/pages/TypingTestPage.tsx src/components/TypingTest.tsx src/i18n/speedPages'],
    ['/average-typing-speed/', 'src/pages/AverageTypingSpeedPage.tsx src/seo/typingStats.ts src/i18n/speedPages'],
    ['/learn/', 'src/pages/LearnPage.tsx'], ['/practice/', 'src/pages/PracticePage.tsx'],
    ['/classroom/', 'src/pages/ClassroomPage.tsx src/pages/ClassroomLandingPage.tsx'],
    ['/guidelines/', 'src/pages/GuidelinesPage.tsx'], ['/about/', 'about/index.html src/pages/AboutPage.tsx'],
    ['/contact/', 'contact/index.html src/pages/ContactPage.tsx'], ['/privacy/', 'privacy/index.html src/pages/PrivacyPage.tsx'],
    ['/terms/', 'terms/index.html src/pages/TermsPage.tsx'],
  ];
  for (const [path, files] of sitePages) {
    const lastmod = lastmodFor(...files.split(' '), ...(localizedKeyByPath[path] ? ['src/seo/localizedRouteMeta.ts'] : []));
    if (!localizedKeyByPath[path]) {
      entries.push(`  <url>\n    <loc>${ORIGIN}${path}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`);
      continue;
    }
    const alts = [['x-default', url('en', path)], ...LOCALES.map((l) => [l, url(l, path)])]
      .map(([h, href]) => `    <xhtml:link rel="alternate" hreflang="${h}" href="${href}"/>`).join('\n');
    for (const lang of LOCALES) {
      entries.push(`  <url>\n    <loc>${url(lang, path)}</loc>\n    <lastmod>${lastmod}</lastmod>\n${alts}\n  </url>`);
    }
  }
  const articlesMod = lastmodFor('src/seo/articles.ts', 'src/pages/ArticlePage.tsx');
  for (const path of ['/articles/', ...ARTICLES.map(articlePath)]) {
    entries.push(`  <url>\n    <loc>${ORIGIN}${path}</loc>\n    <lastmod>${articlesMod}</lastmod>\n  </url>`);
  }
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`);

  console.log(`prerender-seo: wrote ${LOCALES.length} home pages, ${pages.length} route pages, ${translatedCount} translated pages, ${ARTICLES.length + 1} article pages, app shell, 404.html and sitemap.xml (${entries.length} URLs)`);
} finally {
  await vite.close();
}
