import React from 'react';
import { motion } from 'framer-motion';

/** One row of a split-flap departure board: a label and a fixed number of letter tiles. */
export const BoardRow: React.FC<{ label: string; text: string; chars?: number }> = ({ label, text, chars = 16 }) => {
  const tiles = Array.from(text.toLocaleUpperCase()).slice(0, chars);
  while (tiles.length < chars) tiles.push(' ');
  return (
    <div className="flex items-center gap-2">
      <span className="w-10 shrink-0 text-[9px] font-black uppercase tracking-widest text-amber-200/70">{label}</span>
      <div className="flex gap-[2px]" aria-hidden="true">
        {tiles.map((ch, i) => (
          <motion.span
            key={`${i}-${ch}`}
            initial={{ rotateX: -90, opacity: 0.3 }}
            animate={{ rotateX: 0, opacity: 1 }}
            transition={{ duration: 0.25, delay: i * 0.018 }}
            className="flex h-6 w-[15px] sm:w-[17px] items-center justify-center rounded-[3px] bg-slate-950 font-mono text-[12px] font-bold text-amber-100 shadow-[inset_0_-1px_0_rgba(255,255,255,0.08),inset_0_1px_0_rgba(0,0,0,0.6)]"
          >
            {ch}
          </motion.span>
        ))}
      </div>
    </div>
  );
};

export type BoardLabels = { now: string; next: string; platform: string };

/** Board words in every site language. */
export const BOARD_LABELS: Record<string, BoardLabels> = {
  en: { now: 'Now', next: 'Next', platform: 'Platform' },
  es: { now: 'Ahora', next: 'Siguiente', platform: 'Andén' },
  fr: { now: 'Ici', next: 'Suivant', platform: 'Quai' },
  de: { now: 'Jetzt', next: 'Nächster', platform: 'Gleis' },
  pt: { now: 'Agora', next: 'Próxima', platform: 'Plataforma' },
  it: { now: 'Ora', next: 'Prossima', platform: 'Binario' },
  ja: { now: '現在', next: '次', platform: 'ホーム' },
  ko: { now: '현재', next: '다음', platform: '플랫폼' },
  hi: { now: 'अभी', next: 'अगला', platform: 'प्लेटफ़ॉर्म' },
};

export const boardLabelsFor = (lang: string): BoardLabels => BOARD_LABELS[lang] || BOARD_LABELS.en;
