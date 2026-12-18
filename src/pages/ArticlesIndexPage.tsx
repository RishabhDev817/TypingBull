import React from 'react';
import { Link } from 'react-router-dom';
import { SiteFooter } from '../components/navigation/SiteFooter';
import { usePageSEO } from '../hooks/usePageSEO';
import { ARTICLES, articlePath } from '../seo/articles';
import { ARTICLES_INDEX } from '../seo/articlesIndex';

/** /articles/: every article, newest first. */
export const ArticlesIndexPage: React.FC = () => {
  usePageSEO({
    lang: 'en',
    canonicalPath: '/articles/',
    title: ARTICLES_INDEX.title,
    description: ARTICLES_INDEX.description,
    exactCanonical: true,
  });

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <main className="flex-1 max-w-3xl mx-auto px-4 pt-8 pb-24 w-full space-y-8">
        <header className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">{ARTICLES_INDEX.h1}</h1>
          <p className="text-sm sm:text-base font-semibold leading-relaxed text-slate-700 dark:text-slate-200">{ARTICLES_INDEX.intro}</p>
        </header>
        <ul className="space-y-4">
          {ARTICLES.map((a) => (
            <li key={a.slug} lang={a.lang}>
              <Link to={articlePath(a)} className="card-game block p-5 space-y-2 hover:brightness-105">
                <span className="block text-lg font-black text-slate-900 dark:text-white">{a.h1}</span>
                <span className="block text-sm font-semibold text-slate-600 dark:text-slate-300">{a.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </div>
  );
};

export default ArticlesIndexPage;
