import type { SupportedLocale } from '../i18n/ui';

/**
 * Crawlable text that scripts/prerender-seo.mjs bakes into each home page's static HTML.
 * It is real, visible HTML inside #root, so search engines index it and users see it until
 * React mounts and replaces it. Each locale leads with the low-competition long-tail phrases
 * from the Dec 2026 keyword research (autocomplete + per-country SERP checks). Only claim what the app does: the lessons type Latin letters
 * (Japanese, Korean and Hindi passages are romanized), so no Hangul/Devanagari/AZERTY claims.
 */
export type HomeLinkKey = 'learn' | 'typingTest' | 'practice' | 'play' | 'practiceGround' | 'classroom' | 'guidelines' | 'averageTypingSpeed';

export interface HomeSeoContent {
  h1: string;
  intro: string;
  sections: { h2: string; text: string }[];
  faqHeading: string;
  links: Record<HomeLinkKey, string>;
}

export const HOME_SEO_CONTENT: Record<SupportedLocale, HomeSeoContent> = {
  en: {
    h1: 'Free typing practice, typing games for kids and a 1-minute typing test',
    intro:
      'TypingBull is a free place to learn typing online. Follow touch typing lessons from the home row up, play typing games made for kids, practise with typing paragraphs and check your WPM with a typing test. No sign-up needed.',
    sections: [
      { h2: 'Learn typing free, one lesson at a time', text: 'The Great Typing Railway is a step-by-step touch typing course for kids and adults. Start on the home row (ASDF JKL;), then add the top row, bottom row, shift, numbers and punctuation, with a finger guide for every key.' },
      { h2: 'Typing games for kids, free in the browser', text: 'Lilypad Leap helps young typists hop from word to word; Neon Velocity rewards fast, accurate typing. Teachers can open a Classroom with a room code and watch every student’s speed and accuracy live.' },
      { h2: 'Typing practice paragraphs and a typing test', text: 'Practise with timed typing paragraphs across 12 levels, take a 30-second to 5-minute typing test, or race other typists live. Your words per minute and accuracy appear the moment you finish.' },
    ],
    faqHeading: 'Typing practice questions',
    links: { learn: 'Learn typing free', typingTest: 'Free typing test', practice: 'Typing practice paragraphs', play: 'Typing games for kids', practiceGround: 'Live typing races', classroom: 'Classroom mode for teachers', guidelines: 'Touch typing finger guide', averageTypingSpeed: 'Average typing speed' },
  },
  es: {
    h1: 'Mecanografía online gratis: juegos de mecanografía y test para niños',
    intro:
      'TypingBull es un sitio gratis para practicar mecanografía en español. Sigue lecciones paso a paso desde la fila guía, juega a juegos de mecanografía para niños y mide tu velocidad de escritura con un test. Sin registro.',
    sections: [
      { h2: 'Aprender mecanografía gratis, paso a paso', text: 'El Gran Ferrocarril de Mecanografía es un curso de mecanografía al tacto para niños y adultos. Empieza en la fila guía (ASDF JKLÑ) y sigue con la fila superior, la inferior, mayúsculas, números y signos, con una guía de dedos para cada tecla.' },
      { h2: 'Juegos de mecanografía gratis para niños', text: 'Lilypad Leap ayuda a los más pequeños a saltar de palabra en palabra y Neon Velocity premia la velocidad con precisión. Los profesores pueden abrir una clase con un código y ver en vivo la velocidad de cada alumno.' },
      { h2: 'Test de velocidad de escritura', text: 'Haz un test de mecanografía de 30 segundos a 5 minutos, practica con textos de 12 niveles o compite en carreras en vivo. Verás tus palabras por minuto y tu precisión al terminar.' },
    ],
    faqHeading: 'Preguntas sobre mecanografía',
    links: { learn: 'Aprender mecanografía gratis', typingTest: 'Test de mecanografía', practice: 'Practicar mecanografía', play: 'Juegos de mecanografía', practiceGround: 'Carreras de mecanografía en vivo', classroom: 'Modo clase para profesores', guidelines: 'Guía de dedos', averageTypingSpeed: 'Velocidad media de escritura' },
  },
  fr: {
    h1: 'Apprendre à taper au clavier sans regarder, gratuitement',
    intro:
      'TypingBull est un site gratuit pour apprendre la dactylographie en ligne. Suivez des cours pas à pas depuis la rangée de repos, jouez à des jeux de dactylographie et mesurez votre vitesse de frappe. Sans inscription.',
    sections: [
      { h2: 'Cours de dactylographie gratuits', text: 'Le Grand Chemin de fer de la frappe est un cours de dactylographie pour enfants et adultes. Commencez par la rangée de repos, puis ajoutez la rangée du haut, celle du bas, les majuscules, les chiffres et la ponctuation, avec un guide des doigts pour chaque touche.' },
      { h2: 'Jeux de dactylographie en ligne gratuits', text: 'Lilypad Leap aide les plus jeunes à sauter de mot en mot et Neon Velocity récompense une frappe rapide et précise. Les enseignants peuvent ouvrir une classe avec un code et suivre la vitesse de chaque élève en direct.' },
      { h2: 'Test de vitesse de frappe', text: 'Passez un test de frappe de 30 secondes à 5 minutes, entraînez-vous sur des textes de 12 niveaux ou affrontez d’autres joueurs en direct. Vos mots par minute et votre précision s’affichent dès la fin.' },
    ],
    faqHeading: 'Questions sur la dactylographie',
    links: { learn: 'Apprendre à taper au clavier', typingTest: 'Test de vitesse de frappe', practice: 'Exercices de dactylographie', play: 'Jeux de dactylographie', practiceGround: 'Courses de frappe en direct', classroom: 'Mode classe pour enseignants', guidelines: 'Guide de placement des doigts', averageTypingSpeed: 'Vitesse de frappe moyenne' },
  },
  de: {
    h1: 'Zehnfingersystem lernen – kostenlos, für Kinder und Erwachsene',
    intro:
      'Mit TypingBull lernst du das Zehnfingersystem kostenlos online. Folge den Lektionen ab der Grundreihe, spiele Tippspiele für Kinder und miss deine Schreibgeschwindigkeit im Tipptest. Ohne Anmeldung.',
    sections: [
      { h2: '10 Finger System lernen, Schritt für Schritt', text: 'Die Große Tipp-Eisenbahn ist ein Kurs für das Zehnfingersystem, für Kinder und Erwachsene. Du startest auf der Grundreihe und lernst danach obere und untere Reihe, Großbuchstaben, Zahlen und Satzzeichen, mit einer Fingerhilfe für jede Taste.' },
      { h2: 'Tippspiele für Kinder', text: 'In Lilypad Leap hüpfen junge Tipper von Wort zu Wort, Neon Velocity belohnt schnelles und genaues Tippen. Lehrkräfte öffnen ein Klassenzimmer mit Raumcode und sehen das Tempo jedes Schülers live.' },
      { h2: 'Tipptest in Wörtern pro Minute', text: 'Mach einen Tipptest von 30 Sekunden bis 5 Minuten, übe mit Texten in 12 Stufen oder tritt in Live-Rennen gegen andere an. Wörter pro Minute und Genauigkeit siehst du sofort.' },
    ],
    faqHeading: 'Fragen zum Zehnfingersystem',
    links: { learn: 'Zehnfingersystem lernen', typingTest: 'Tipptest', practice: 'Tippen üben', play: 'Tippspiele', practiceGround: 'Live-Tipprennen', classroom: 'Klassenzimmer für Lehrkräfte', guidelines: 'Fingerhaltung', averageTypingSpeed: 'Durchschnittliche Schreibgeschwindigkeit' },
  },
  pt: {
    h1: 'Aprender a digitar sem olhar o teclado — digitação online grátis',
    intro:
      'O TypingBull é um curso de digitação online grátis. Siga lições passo a passo a partir da fileira base, jogue jogos de digitação em português e meça sua velocidade com um teste de digitação. Sem cadastro.',
    sections: [
      { h2: 'Curso de digitação online gratuito', text: 'A Grande Ferrovia da Digitação ensina a digitar com os dez dedos, para crianças e adultos. Comece na fileira base e avance para a fileira de cima, a de baixo, maiúsculas, números e pontuação, com um guia de dedos para cada tecla.' },
      { h2: 'Jogos de digitação para crianças', text: 'No Lilypad Leap os pequenos pulam de palavra em palavra, e o Neon Velocity premia quem digita rápido e certo. Professores podem abrir uma turma com um código e acompanhar a velocidade de cada aluno ao vivo.' },
      { h2: 'Teste de velocidade de digitação', text: 'Faça um teste de digitação de 30 segundos a 5 minutos, treine com textos em 12 níveis ou dispute corridas ao vivo. Suas palavras por minuto e sua precisão aparecem ao terminar.' },
    ],
    faqHeading: 'Perguntas sobre digitação',
    links: { learn: 'Aprender a digitar', typingTest: 'Teste de digitação', practice: 'Treinar digitação', play: 'Jogos de digitação', practiceGround: 'Corridas de digitação ao vivo', classroom: 'Modo turma para professores', guidelines: 'Guia dos dedos', averageTypingSpeed: 'Velocidade média de digitação' },
  },
  it: {
    h1: 'Imparare a scrivere con 10 dita sulla tastiera, gratis',
    intro:
      'TypingBull è un sito gratuito per la dattilografia online. Segui lezioni passo dopo passo dalla riga base, gioca a giochi di dattilografia per bambini e misura la tua velocità di scrittura. Senza registrazione.',
    sections: [
      { h2: 'Lezioni gratuite per scrivere con 10 dita', text: 'La Grande Ferrovia della Dattilografia è un corso per scrivere con 10 dita, per bambini e adulti. Si parte dalla riga base e si aggiungono riga superiore, inferiore, maiuscole, numeri e punteggiatura, con una guida delle dita per ogni tasto.' },
      { h2: 'Giochi di dattilografia per bambini', text: 'In Lilypad Leap i più piccoli saltano di parola in parola, Neon Velocity premia chi scrive veloce e preciso. Gli insegnanti possono aprire una classe con un codice e seguire dal vivo la velocità di ogni alunno.' },
      { h2: 'Test di velocità di scrittura sulla tastiera', text: 'Fai un test da 30 secondi a 5 minuti, esercitati con testi su 12 livelli o sfida altri giocatori dal vivo. Parole al minuto e precisione compaiono appena finisci.' },
    ],
    faqHeading: 'Domande sulla dattilografia',
    links: { learn: 'Scrivere con 10 dita', typingTest: 'Test velocità di scrittura', practice: 'Esercizi di dattilografia', play: 'Giochi di dattilografia', practiceGround: 'Gare di scrittura dal vivo', classroom: 'Modalità classe per insegnanti', guidelines: 'Posizione delle dita', averageTypingSpeed: 'Velocità media di scrittura' },
  },
  ja: {
    h1: '無料のタイピング練習と、小学生も楽しいタイピングゲーム',
    intro:
      'TypingBull は無料のタイピング練習サイトです。ホームポジションから順にブラインドタッチを練習し、タイピングゲームで遊び、タイピングテストで速度を測れます。ローマ字入力に対応、登録不要です。',
    sections: [
      { h2: 'ホームポジションから学ぶブラインドタッチ練習', text: '「タイピング鉄道」は子どもから大人まで使えるタッチタイピングのコースです。ホームポジション（ASDF JKL;）から始めて、上段、下段、シフト、数字、記号へと進みます。すべてのキーに指のガイドがあります。' },
      { h2: '無料のタイピングゲーム（小学生にもおすすめ）', text: 'Lilypad Leap は言葉から言葉へジャンプするやさしいゲーム、Neon Velocity は速く正確に打つほど進むゲームです。先生はルームコードでクラスを作り、生徒の速度をリアルタイムで確認できます。' },
      { h2: '1分のタイピングテスト', text: '30秒から5分までのタイピングテスト、12段階の長文練習、リアルタイム対戦が楽しめます。終わるとすぐに1分あたりの単語数（WPM）と正確さが表示されます。' },
    ],
    faqHeading: 'タイピング練習のよくある質問',
    links: { learn: 'ブラインドタッチ練習', typingTest: 'タイピングテスト', practice: 'タイピング練習（長文）', play: 'タイピングゲーム', practiceGround: 'リアルタイム対戦', classroom: '先生向けクラスモード', guidelines: '指の位置ガイド', averageTypingSpeed: 'タイピング速度の平均' },
  },
  ko: {
    h1: '무료 영어 타자연습 게임과 타자 속도 테스트',
    intro:
      'TypingBull은 무료 영어 타자연습 사이트입니다. 기본 자리부터 단계별로 연습하고, 타자 게임을 즐기고, 타자 속도 테스트로 실력을 확인하세요. 가입이 필요 없습니다.',
    sections: [
      { h2: '단계별 영어 타자연습', text: '타자 철도 코스는 아이와 어른 모두를 위한 단계별 영어 타자연습입니다. 기본 자리(ASDF JKL;)에서 시작해 윗줄, 아랫줄, 시프트, 숫자, 문장부호까지 배우며, 모든 키에 손가락 가이드가 있습니다.' },
      { h2: '무료 영어 타자연습 게임', text: 'Lilypad Leap은 단어를 따라 뛰어다니는 쉬운 게임, Neon Velocity는 빠르고 정확할수록 앞서가는 게임입니다. 선생님은 방 코드로 수업을 열고 학생별 타자 속도를 실시간으로 볼 수 있습니다.' },
      { h2: '영어 타자 속도 테스트', text: '30초부터 5분까지 타자 속도 테스트를 하고, 12단계 긴 글 연습이나 실시간 타자 대결도 할 수 있습니다. 끝나면 분당 단어 수(WPM)와 정확도가 바로 나옵니다.' },
    ],
    faqHeading: '타자연습 자주 묻는 질문',
    links: { learn: '영어 타자연습', typingTest: '타자 속도 테스트', practice: '긴 글 타자연습', play: '타자 게임', practiceGround: '실시간 타자 대결', classroom: '선생님용 수업 모드', guidelines: '손가락 위치 가이드', averageTypingSpeed: '평균 타자 속도' },
  },
  hi: {
    h1: 'टाइपिंग सीखें ऑनलाइन फ्री — English typing practice और typing test',
    intro:
      'TypingBull पर आप फ्री में typing sikhe online कर सकते हैं। होम रो से स्टेप-बाय-स्टेप English typing सीखें, typing practice paragraph से अभ्यास करें, typing games खेलें और typing test से अपनी स्पीड जानें। कोई साइन-अप नहीं।',
    sections: [
      { h2: 'स्टेप-बाय-स्टेप टाइपिंग सीखें', text: 'Great Typing Railway बच्चों और बड़ों के लिए touch typing कोर्स है। होम रो (ASDF JKL;) से शुरू करें, फिर ऊपर की लाइन, नीचे की लाइन, shift, नंबर और विराम चिह्न सीखें। हर key के लिए finger guide मिलता है।' },
      { h2: 'Typing practice paragraph और typing games', text: '12 लेवल के typing practice paragraph से अभ्यास करें। बच्चों के लिए Lilypad Leap और तेज़ typists के लिए Neon Velocity जैसे typing games भी हैं। टीचर room code से Classroom खोलकर हर छात्र की स्पीड लाइव देख सकते हैं।' },
      { h2: 'English typing test online', text: '30 सेकंड से 5 मिनट तक का English typing test दें या लाइव typing race में दूसरों से मुकाबला करें। खत्म होते ही आपकी WPM (words per minute) और accuracy दिखती है।' },
    ],
    faqHeading: 'टाइपिंग से जुड़े सवाल',
    links: { learn: 'टाइपिंग सीखें', typingTest: 'English typing test', practice: 'Typing practice paragraph', play: 'Typing games', practiceGround: 'लाइव typing race', classroom: 'टीचर के लिए Classroom', guidelines: 'Finger guide', averageTypingSpeed: 'औसत typing speed' },
  },
};
