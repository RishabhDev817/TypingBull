import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SiteFooter } from '../components/navigation/SiteFooter';
import { usePageSEO } from '../hooks/usePageSEO';
import { articleBySlug, articlePath } from '../seo/articles';
import { localeHref } from '../i18n/utils';
import { NotFoundPage } from './NotFoundPage';

const HEADINGS = {
  en: { faq: 'Frequently asked questions', related: 'Keep practising', all: 'All articles' },
  ja: { faq: 'よくある質問', related: 'あわせて使いたい', all: '記事一覧' },
} as const;

/** One long-form article. Same copy as the pre-rendered HTML (scripts/prerender-seo.mjs). */
export const ArticlePage: React.FC = () => {
  const { slug = '' } = useParams();
  // The router strips the /xx/ prefix and trailing slash from its location, so read the real URL.
  const pathname = typeof window === 'undefined' ? '' : window.location.pathname;
  const article = articleBySlug(slug);
  usePageSEO({
    lang: article?.lang ?? 'en',
    canonicalPath: article ? articlePath(article) : pathname,
    title: article ? `${article.title} | TypingBull` : undefined,
    description: article?.description,
    exactCanonical: Boolean(article),
    noindex: !article,
  });

  if (!article) return <NotFoundPage />;
  // Each article lives at one URL: send /articles/<ja-slug>/ or a slashless URL to the canonical one.
  if (pathname !== articlePath(article)) return <Navigate to={articlePath(article)} replace />;

  const h = HEADINGS[article.lang as keyof typeof HEADINGS] ?? HEADINGS.en;
  const prose = 'text-sm sm:text-base font-semibold leading-relaxed text-slate-700 dark:text-slate-200';

  return (
    <div className="min-h-screen flex flex-col font-sans" lang={article.lang}>
      <main className="flex-1 max-w-3xl mx-auto px-4 pt-8 pb-24 w-full space-y-8">
        <header className="space-y-4">
          <Link to="/articles/" className="text-sm font-black text-primary underline underline-offset-2">
            {h.all}
          </Link>
          <h1 className="text-3xl sm:text-4xl font-black leading-tight text-slate-900 dark:text-white">{article.h1}</h1>
          <p className={prose}>{article.intro}</p>
        </header>

        {article.sections.map((s) => (
          <section key={s.h2} className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">{s.h2}</h2>
            {s.paragraphs.map((p) => (
              <p key={p} className={prose}>{p}</p>
            ))}
          </section>
        ))}

        <section aria-labelledby="article-faq" className="space-y-4">
          <h2 id="article-faq" className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">{h.faq}</h2>
          {article.faq.map((f) => (
            <details key={f.question} className="card-game card-static p-5">
              <summary className="cursor-pointer font-black text-slate-900 dark:text-white text-sm sm:text-base">{f.question}</summary>
              <p className={`mt-3 ${prose}`}>{f.answer}</p>
            </details>
          ))}
        </section>

        <nav aria-labelledby="article-related" className="card-game card-static p-6 space-y-3">
          <h2 id="article-related" className="text-lg font-black text-slate-900 dark:text-white">{h.related}</h2>
          <ul className="space-y-2">
            {article.related.map(([path, label]) => (
              <li key={path}>
                <Link
                  to={path.startsWith('/articles/') ? path : localeHref(path, article.lang)}
                  className="inline-flex items-center gap-2 min-h-11 font-black text-primary hover:underline"
                >
                  {label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>
      <SiteFooter />
    </div>
  );
};

export default ArticlePage;
