import type { SupportedLocale } from '../i18n/ui';

export interface LocalizedSEOMetadata {
  title: string;
  description: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  locale: string;
}

// Titles and descriptions lead with the low-competition long-tail phrase each market
// actually searches (Dec 2026 keyword research). Keep titles <= 60 chars, descriptions <= 160.
export const SEO_DATA_BY_LANG: Record<SupportedLocale, LocalizedSEOMetadata> = {
  en: {
    title: 'Free Typing Practice & Typing Games for Kids | TypingBull',
    description:
      'Learn typing free with step-by-step touch typing lessons, typing games for kids, typing practice paragraphs and a 1-minute typing test. No sign-up.',
    keywords:
      'typing games for kids free, typing practice paragraphs, typing test for kids free, typing practice for adults, touch typing practice, learn typing free, typing test',
    ogTitle: 'TypingBull — Free Typing Practice, Typing Games for Kids & Typing Test',
    ogDescription:
      'Free touch typing lessons, typing games for kids, live typing races and a 1-minute WPM typing test. Works in your browser, no sign-up needed.',
    locale: 'en_US',
  },
  es: {
    title: 'Mecanografía Gratis: Juegos y Test para Niños | TypingBull',
    description:
      'Aprende mecanografía online gratis con lecciones paso a paso, juegos de mecanografía para niños y un test de velocidad de escritura. Sin registro.',
    keywords:
      'mecanografía para niños gratis, juegos de mecanografía gratis, practicar mecanografía en español, mecanografía online gratis, aprender mecanografía gratis, test de mecanografía',
    ogTitle: 'TypingBull — Mecanografía online gratis, juegos y test para niños',
    ogDescription:
      'Practica mecanografía en español gratis: lecciones paso a paso, juegos de mecanografía para niños, carreras en vivo y test de velocidad de escritura.',
    locale: 'es_ES',
  },
  fr: {
    title: 'Apprendre à taper au clavier : jeux de dactylo gratuits',
    description:
      'Apprenez à taper au clavier sans regarder avec des cours de dactylographie gratuits, des jeux de dactylographie en ligne et un test de vitesse de frappe.',
    keywords:
      'apprendre à taper au clavier sans regarder, jeux de dactylographie en ligne gratuit, cours de dactylographie gratuit, test de vitesse de frappe, dactylographie',
    ogTitle: 'TypingBull — Apprendre à taper au clavier sans regarder, gratuitement',
    ogDescription:
      'Cours de dactylographie gratuits, jeux de dactylo en ligne pour enfants, courses en direct et test de vitesse de frappe. Sans inscription.',
    locale: 'fr_FR',
  },
  de: {
    title: 'Zehnfingersystem lernen kostenlos: Tippspiele & Tipptest',
    description:
      'Zehnfingersystem kostenlos online lernen: Schritt für Schritt, mit Tippspielen für Kinder und einem Tipptest in Wörtern pro Minute. Ohne Anmeldung.',
    keywords:
      'zehnfingersystem lernen kinder, zehnfingersystem lernen kostenlos, tipptest wörter pro minute, 10 finger system lernen, tippen lernen kostenlos, tipptest',
    ogTitle: 'TypingBull — Zehnfingersystem lernen kostenlos, für Kinder und Erwachsene',
    ogDescription:
      'Kostenlose Lektionen für das Zehnfingersystem, Tippspiele für Kinder, Live-Tipprennen und ein Tipptest in Wörtern pro Minute. Direkt im Browser.',
    locale: 'de_DE',
  },
  pt: {
    title: 'Aprender a Digitar Grátis: Jogos de Digitação | TypingBull',
    description:
      'Aprenda a digitar sem olhar o teclado com um curso de digitação online grátis, jogos de digitação em português e teste de velocidade. Sem cadastro.',
    keywords:
      'aprender a digitar sem olhar o teclado, jogos de digitação em português, digitação online grátis, curso de digitação online gratuito, teste de digitação',
    ogTitle: 'TypingBull — Aprender a digitar sem olhar o teclado, grátis',
    ogDescription:
      'Curso de digitação online grátis, jogos de digitação para crianças, corridas ao vivo e teste de velocidade de digitação. Direto no navegador.',
    locale: 'pt_BR',
  },
  it: {
    title: 'Scrivere con 10 dita gratis: giochi di dattilografia',
    description:
      'Impara a scrivere con 10 dita sulla tastiera con lezioni gratuite, giochi di dattilografia per bambini e un test di velocità di scrittura.',
    keywords:
      'imparare a scrivere con 10 dita sulla tastiera, giochi dattilografia per bambini, test velocità di scrittura sulla tastiera, dattilografia online gratis, dattilografia',
    ogTitle: 'TypingBull — Imparare a scrivere con 10 dita sulla tastiera, gratis',
    ogDescription:
      'Lezioni gratuite per scrivere con 10 dita, giochi di dattilografia per bambini, gare dal vivo e test di velocità di scrittura. Senza registrazione.',
    locale: 'it_IT',
  },
  ja: {
    title: 'タイピング練習 無料｜小学生も楽しいタイピングゲーム | TypingBull',
    description:
      '無料のタイピング練習サイト。ホームポジションから学ぶブラインドタッチ練習、小学生も楽しめるタイピングゲーム、1分のタイピングテスト。登録不要。',
    keywords:
      'ブラインドタッチ 練習 無料, タイピングゲーム 無料 小学生, タッチタイピング ホームポジション, タイピング練習 無料, タイピングテスト',
    ogTitle: 'TypingBull — 無料タイピング練習＆小学生も楽しいタイピングゲーム',
    ogDescription:
      'ホームポジションから学べる無料のブラインドタッチ練習、タイピングゲーム、リアルタイム対戦、1分のタイピングテスト。ブラウザですぐ始められます。',
    locale: 'ja_JP',
  },
  ko: {
    title: '영어 타자연습 게임 무료 사이트 | TypingBull',
    description:
      '무료 영어 타자연습 사이트. 단계별 타자 연습, 아이들도 즐기는 타자 게임, 1분 타자 속도 테스트와 실시간 타자 대결까지. 가입 없이 바로 시작하세요.',
    keywords:
      '영어 타자연습 게임, 타자 연습 사이트 무료, 타자 속도 테스트 영어, 영어 타자연습, 타자속도 테스트',
    ogTitle: 'TypingBull — 무료 영어 타자연습 게임 & 타자 속도 테스트',
    ogDescription:
      '단계별 영어 타자연습, 아이들을 위한 타자 게임, 실시간 타자 대결, 1분 타자 속도 테스트. 가입 없이 브라우저에서 바로 시작하세요.',
    locale: 'ko_KR',
  },
  hi: {
    title: 'Typing Sikhe Online Free: टाइपिंग सीखें | TypingBull',
    description:
      'टाइपिंग सीखें फ्री: स्टेप-बाय-स्टेप English typing practice, typing practice paragraph, बच्चों के लिए typing games और 1 मिनट का typing test.',
    keywords:
      'typing sikhe online, टाइपिंग सीखें, typing practice paragraph, english typing test online, typing test online',
    ogTitle: 'TypingBull — Typing Sikhe Online Free: टाइपिंग सीखें',
    ogDescription:
      'फ्री English typing practice, typing games, लाइव typing race और 1 मिनट का typing test. कोई साइन-अप नहीं, सीधे ब्राउज़र में।',
    locale: 'hi_IN',
  },
};
