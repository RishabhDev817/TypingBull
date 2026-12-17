import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SceneBanner } from '../components/SceneBanner';
import { SpeedGauge } from '../components/SpeedGauge';
import { SiteFooter } from '../components/navigation/SiteFooter';
import { usePageSEO } from '../hooks/usePageSEO';
import { useI18n } from '../context/I18nContext';
import { routeMetaFor } from '../seo/localizedRouteMeta.ts';
import { speedPagesText } from '../i18n/speedPages';
import { getLocalizedPathname } from '../i18n/utils';
import { SPEED_BANDS, TARGETS_BY_PURPOSE, bandForWpm } from '../seo/typingStats';

const rangeLabel = (min: number, max: number) => (Number.isFinite(max) ? `${min}–${max - 1}` : `${min}+`);

export const AverageTypingSpeedPage: React.FC = () => {
  const { currentLang } = useI18n();
  usePageSEO({
    lang: currentLang,
    canonicalPath: '/average-typing-speed/',
    title: routeMetaFor('averageTypingSpeed', currentLang).title,
    description: routeMetaFor('averageTypingSpeed', currentLang).description,
  });
  const all = speedPagesText(currentLang);
  const tx = all.speed;
  const loc = <B extends { id: string }>(b: B) => ({ ...b, ...all.bands[b.id as keyof typeof all.bands] });
  // Keep the visitor's language and use the canonical trailing-slash URL (no redirect hop).
  const to = (path: string) => getLocalizedPathname(path, currentLang).replace(/\/?$/, '/');

  const [value, setValue] = useState('');
  const wpm = Number.parseInt(value, 10);
  // Anything above this is beyond the fastest speeds ever recorded, so it is more likely a typo
  const MAX_PLAUSIBLE_WPM = 250;
  const implausible = Number.isFinite(wpm) && wpm > MAX_PLAUSIBLE_WPM;
  const band = Number.isFinite(wpm) && wpm >= 0 && !implausible ? loc(bandForWpm(wpm)) : null;
  const nextRaw = band ? SPEED_BANDS[SPEED_BANDS.findIndex((b) => b.id === band.id) + 1] : undefined;
  const next = nextRaw ? loc(nextRaw) : undefined;

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <main className="flex-1 max-w-4xl mx-auto px-4 pt-8 pb-24 w-full space-y-10">
        <SceneBanner title={tx.bannerTitle} mood={band && band.min >= 55 ? 'cheering' : 'happy'}>
          {tx.bannerBody}
        </SceneBanner>

        <section className="card-game card-static p-6 sm:p-8 space-y-4" aria-labelledby="check-heading">
          <h2 id="check-heading" className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {tx.checkH2}
          </h2>
          <div className="flex flex-wrap items-end gap-3">
            <label className="text-sm font-black text-slate-800 dark:text-slate-100">
              {tx.yourWpm}
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={300}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={tx.placeholder}
                className="block mt-1 w-32 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-base font-bold text-slate-900 dark:text-white"
              />
            </label>
            <Link
              to={to('/typing-test')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-black transition-colors"
            >
              {tx.takeTest} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {implausible && (
            <p role="status" className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm font-semibold text-slate-800 dark:text-slate-100">
              {tx.implausible}
            </p>
          )}
          {band && (
            <div className="space-y-4">
              <p role="status" className="rounded-2xl border border-purple-500/25 bg-purple-500/10 p-4 text-sm font-semibold text-slate-800 dark:text-slate-100">
                <strong className="block">{band.title}</strong>{band.blurb}{next ? tx.nextLevel(next.title, next.min, next.min - wpm) : ''}
              </p>
              <SpeedGauge wpm={wpm} />
              <Link
                to={to('/learn')}
                className="inline-flex items-center justify-center gap-2 min-h-12 px-6 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-base font-black shadow-lg hover:brightness-110 active:scale-[0.98] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              >
                {next ? tx.reachCta(next.min) : tx.keepEdge} <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>

        <section className="space-y-4" aria-labelledby="bands-heading">
          <h2 id="bands-heading" className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {tx.bandsH2}
          </h2>
          <div className="card-game card-static overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{tx.bandsCaption}</caption>
              <thead>
                <tr className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th scope="col" className="p-4">{tx.colLevel}</th>
                  <th scope="col" className="p-4">{tx.colWpm}</th>
                  <th scope="col" className="p-4">{tx.colMeaning}</th>
                </tr>
              </thead>
              <tbody className="font-semibold text-slate-800 dark:text-slate-100">
                {SPEED_BANDS.map(loc).map((b) => (
                  <tr key={b.id} aria-current={band?.id === b.id ? 'true' : undefined} className={`border-t border-slate-200/70 dark:border-slate-700/60 ${band?.id === b.id ? 'bg-purple-500/15' : ''}`}>
                    <th scope="row" className="p-4 font-black">{b.title}<span className="block text-xs font-semibold text-slate-500 dark:text-slate-400">{b.label}</span></th>
                    <td className="p-4 whitespace-nowrap">{rangeLabel(b.min, b.max)}</td>
                    <td className="p-4">{b.blurb}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {tx.bandsNote}
          </p>
        </section>

        <section className="space-y-4" aria-labelledby="jobs-heading">
          <h2 id="jobs-heading" className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {tx.jobsH2}
          </h2>
          <div className="card-game card-static overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{tx.jobsCaption}</caption>
              <thead>
                <tr className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th scope="col" className="p-4">{tx.colPurpose}</th>
                  <th scope="col" className="p-4">{tx.colTypical}</th>
                  <th scope="col" className="p-4">{tx.colNote}</th>
                </tr>
              </thead>
              <tbody className="font-semibold text-slate-800 dark:text-slate-100">
                {TARGETS_BY_PURPOSE.map((r, i) => ({ ...r, ...all.purposes[i] })).map((r) => (
                  <tr key={r.purpose} className="border-t border-slate-200/70 dark:border-slate-700/60">
                    <th scope="row" className="p-4 font-black">{r.purpose}</th>
                    <td className="p-4 whitespace-nowrap">{r.wpm}</td>
                    <td className="p-4">{r.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card-game card-static p-6 sm:p-8 space-y-3">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">{tx.raiseH2}</h2>
          <ol className="list-decimal pl-5 space-y-2 text-sm sm:text-base font-semibold text-slate-700 dark:text-slate-200">
            {tx.raise.map((r) => (
              <li key={r.before}>
                {r.before}
                {r.link && <Link to={to(r.link.to)} className="text-purple-600 dark:text-purple-300 underline underline-offset-2">{r.link.text}</Link>}
                {r.after}
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="faq-heading" className="space-y-4">
          <h2 id="faq-heading" className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {tx.faqH2}
          </h2>
          <div className="space-y-3">
            {tx.faq.map((f) => (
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
      </main>
      <SiteFooter />
    </div>
  );
};

export default AverageTypingSpeedPage;
