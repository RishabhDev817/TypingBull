import React from 'react';
import type { PageGuide as PageGuideData } from '../seo/pageGuides';

/**
 * Guide sections + FAQ for a landing page. Same copy as the pre-rendered HTML
 * (scripts/prerender-seo.mjs), so search engines that run JavaScript see it too.
 */
export const PageGuide: React.FC<{ guide: PageGuideData; className?: string }> = ({ guide, className = '' }) => (
  <div className={`w-full max-w-4xl mx-auto space-y-6 ${className}`}>
    {guide.sections.map((s) => (
      <section key={s.h2} className="card-game card-static p-6 sm:p-8 space-y-3">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">{s.h2}</h2>
        <p className="text-sm sm:text-base font-semibold leading-relaxed text-slate-700 dark:text-slate-200">{s.text}</p>
      </section>
    ))}
    <section aria-labelledby="page-guide-faq" className="space-y-4">
      <h2 id="page-guide-faq" className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
        {guide.faqHeading}
      </h2>
      <div className="space-y-3">
        {guide.faq.map((f) => (
          <details key={f.question} className="card-game card-static p-5">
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
  </div>
);
