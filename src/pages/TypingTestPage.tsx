import React, { Suspense, lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SceneBanner } from '../components/SceneBanner';
import { SiteFooter } from '../components/navigation/SiteFooter';
import { usePageSEO } from '../hooks/usePageSEO';
import { useI18n } from '../context/I18nContext';
import { routeMetaFor } from '../seo/localizedRouteMeta.ts';
import { speedPagesText } from '../i18n/speedPages';
import { getLocalizedPathname } from '../i18n/utils';

const TypingTest = lazy(() => import('../components/TypingTest'));

export const TypingTestPage: React.FC = () => {
  const { currentLang } = useI18n();
  const [showingResult, setShowingResult] = useState(false);
  usePageSEO({
    lang: currentLang,
    canonicalPath: '/typing-test/',
    title: routeMetaFor('typingTest', currentLang).title,
    description: routeMetaFor('typingTest', currentLang).description,
  });
  const tx = speedPagesText(currentLang).test;
  // Keep the visitor's language and use the canonical trailing-slash URL (no redirect hop).
  const to = (path: string) => getLocalizedPathname(path, currentLang).replace(/\/?$/, '/');

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <main className="flex-1 max-w-4xl mx-auto px-4 pt-8 pb-24 w-full space-y-10">
        <SceneBanner title={tx.bannerTitle} mood="typing" hideMascot={showingResult}>
          {tx.bannerBody}
          <span className="hidden sm:inline">{tx.bannerMore}</span>
        </SceneBanner>

        <Suspense fallback={<div className="card-game card-static h-72 animate-pulse" aria-hidden="true" />}>
          <TypingTest onPhaseChange={(p) => setShowingResult(p === 'done')} />
        </Suspense>

        <section className="card-game card-static p-6 sm:p-8 space-y-3">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">{tx.howH2}</h2>
          <p className="text-sm sm:text-base font-semibold leading-relaxed text-slate-700 dark:text-slate-200">{tx.howP1}</p>
          <p className="text-sm sm:text-base font-semibold leading-relaxed text-slate-700 dark:text-slate-200">
            {tx.howP2.before}
            {tx.howP2.link && (
              <Link to={to(tx.howP2.link.to)} className="text-purple-600 dark:text-purple-300 underline underline-offset-2">
                {tx.howP2.link.text}
              </Link>
            )}
            {tx.howP2.after}
          </p>
        </section>

        <section className="card-game card-static p-6 sm:p-8 space-y-3">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">{tx.tipsH2}</h2>
          <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base font-semibold text-slate-700 dark:text-slate-200">
            {tx.tips.map((tip) => <li key={tip}>{tip}</li>)}
          </ul>
        </section>

        <section aria-labelledby="faq-heading" className="space-y-4">
          <h2 id="faq-heading" className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {tx.faqH2}
          </h2>
          <div className="space-y-3">
            {tx.faq.map((f) => (
              <details key={f.question} className="card-game card-static p-5 group">
                <summary className="cursor-pointer font-black text-slate-900 dark:text-white text-sm sm:text-base">
                  {f.question}
                </summary>
                <p className="mt-3 text-sm sm:text-base font-semibold leading-relaxed text-slate-700 dark:text-slate-200">
                  {f.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        <section className="card-game card-static p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">{tx.ctaH2}</h2>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {tx.ctaBody}
            </p>
          </div>
          <Link
            to={to('/learn')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-black transition-colors"
          >
            {tx.ctaButton} <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
};

export default TypingTestPage;
