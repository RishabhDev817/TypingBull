/**
 * Translated SEO meta for the sub-pages whose in-app text is already localized.
 * Used by the pages (via routeMetaFor) and by scripts/prerender-seo.mjs, which writes
 * /<lang>/<page>/index.html from it. English lives in routeMeta.ts.
 *
 * Keywords come from the Dec 2026 per-market research (SEO_KEYWORD_MAP.md): the long,
 * low-competition phrase leads the title and H1. Keep titles <= 60 characters and
 * descriptions 70–160 (tests/seoCanonical.test.ts checks this).
 *
 * Typing test and average typing speed are translated in i18n/speedPages (page text, test UI
 * and word lists together), and routeMetaFor reads their meta from there.
 */
import type { SupportedLocale } from '../i18n/ui';
import { speedPagesText } from '../i18n/speedPages/index.ts';
import { ROUTE_META } from './routeMeta.ts';

export const LOCALIZED_ROUTE_KEYS = ['learn', 'play', 'practiceGround', 'practice', 'guidelines', 'classroom', 'typingTest', 'averageTypingSpeed'] as const;
/** Keys whose translations live in i18n/speedPages rather than in LOCALIZED_ROUTE_META below. */
type SpeedKey = 'typingTest' | 'averageTypingSpeed';
export type LocalizedRouteKey = (typeof LOCALIZED_ROUTE_KEYS)[number];

export interface LocalizedRouteMeta {
  title: string;
  description: string;
  h1: string;
  intro: string;
  /** Short name for the breadcrumb. */
  crumb: string;
}

export const LOCALIZED_PATHS: Record<LocalizedRouteKey, string> = {
  learn: '/learn/',
  play: '/play/',
  practiceGround: '/practice-ground/',
  practice: '/practice/',
  guidelines: '/guidelines/',
  classroom: '/classroom/',
  typingTest: '/typing-test/',
  averageTypingSpeed: '/average-typing-speed/',
};

type NonEnglish = Exclude<SupportedLocale, 'en'>;

export const LOCALIZED_ROUTE_META: Record<NonEnglish, Record<Exclude<LocalizedRouteKey, SpeedKey>, LocalizedRouteMeta>> = {
  es: {
    learn: {
      title: 'Aprender Mecanografía Gratis: Lecciones | TypingBull',
      description: 'Aprende mecanografía gratis con lecciones paso a paso para niños y adultos: fila guía, filas superior e inferior, mayúsculas y números. Sin registro.',
      h1: 'Aprender mecanografía gratis, lección a lección',
      intro: 'El Gran Ferrocarril de Mecanografía es un curso gratuito y ordenado. Empieza por la fila guía, suma las demás filas, mayúsculas, números y símbolos, y gana estrellas a medida que mejoran tu velocidad y precisión.',
      crumb: 'Aprender',
    },
    play: {
      title: 'Juegos de Mecanografía Gratis para Niños | TypingBull',
      description: 'Juegos de mecanografía gratis para niños y adultos: Lilypad Leap para empezar y Neon Velocity para los más rápidos. Mejora velocidad y precisión jugando.',
      h1: 'Juegos de mecanografía gratis para niños y adultos',
      intro: 'Elige un juego y escribe para jugar. Lilypad Leap es tranquilo e ideal para principiantes; Neon Velocity premia la escritura rápida y precisa.',
      crumb: 'Juegos',
    },
    practiceGround: {
      title: 'Carreras de Mecanografía en Vivo Gratis | TypingBull',
      description: 'Compite en carreras de mecanografía en tiempo real contra otras personas o bots. Partida rápida o sala privada con código. Gratis y sin registro.',
      h1: 'Carreras de mecanografía en vivo',
      intro: 'Escribe el mismo texto que tus rivales y mira el progreso de todos en directo. Únete a una partida rápida o crea una sala privada y comparte el código con tus amigos.',
      crumb: 'Carreras',
    },
    practice: {
      title: 'Practicar Mecanografía: Textos con Tiempo | TypingBull',
      description: 'Practica mecanografía con textos cronometrados en 12 niveles, de frases cortas a párrafos largos. Mide tus palabras por minuto y tu precisión. Gratis.',
      h1: 'Practicar mecanografía con textos y tiempo',
      intro: 'Doce niveles de textos, de frases sencillas a párrafos completos. Cada sesión muestra tus palabras por minuto y tu precisión para que veas cómo avanzas.',
      crumb: 'Práctica',
    },
    guidelines: {
      title: 'Posición de los Dedos al Teclear: Guía | TypingBull',
      description: 'Aprende la posición correcta de los dedos en el teclado: fila guía (ASDF y JKL), postura y ergonomía, con un mapa interactivo de qué dedo pulsa cada tecla.',
      h1: 'Guía de mecanografía: posición de los dedos y postura',
      intro: 'Apoya los dedos en la fila guía, nota las marcas de la F y la J y deja que cada dedo se encargue de sus teclas. Un mapa interactivo muestra el dedo correcto para cada tecla.',
      crumb: 'Guía',
    },
    classroom: {
      title: 'Mecanografía en Clase: Aula en Vivo Gratis | TypingBull',
      description: 'Aula de mecanografía en tiempo real para docentes: crea una sala, comparte el código y sigue la velocidad y precisión de cada alumno. Sin cuentas de alumnos.',
      h1: 'Aula de mecanografía en vivo para docentes',
      intro: 'El docente crea una sala con un código de 6 caracteres y los alumnos entran solo con un nombre. Sigue en directo el progreso, la velocidad y la precisión de toda la clase.',
      crumb: 'Aula',
    },
  },
  fr: {
    learn: {
      title: 'Apprendre à Taper au Clavier : Cours Gratuits | TypingBull',
      description: 'Apprenez à taper au clavier sans regarder avec des leçons gratuites pas à pas : rangée de repos, rangées du haut et du bas, majuscules et chiffres.',
      h1: 'Apprendre à taper au clavier, leçon après leçon',
      intro: 'La Grande Ligne Dactylographique est un cours gratuit et progressif. Commencez par la rangée de repos, ajoutez les autres rangées, les majuscules, les chiffres et les symboles, et gagnez des étoiles en progressant.',
      crumb: 'Apprendre',
    },
    play: {
      title: 'Jeux de Dactylographie Gratuits en Ligne | TypingBull',
      description: 'Jeux de dactylographie en ligne gratuits pour enfants et adultes : Lilypad Leap pour débuter, Neon Velocity pour les plus rapides. Progressez en jouant.',
      h1: 'Jeux de dactylographie gratuits pour enfants et adultes',
      intro: 'Choisissez un jeu et tapez pour jouer. Lilypad Leap est doux et idéal pour les débutants ; Neon Velocity récompense une frappe rapide et précise.',
      crumb: 'Jeux',
    },
    practiceGround: {
      title: 'Course de Dactylo en Direct, Gratuite | TypingBull',
      description: 'Affrontez d’autres joueurs ou des bots dans des courses de dactylographie en temps réel. Partie rapide ou salon privé avec un code. Gratuit, sans inscription.',
      h1: 'Courses de dactylographie en direct',
      intro: 'Tapez le même texte que vos adversaires et suivez la progression de chacun en direct. Lancez une partie rapide ou créez un salon privé et partagez le code.',
      crumb: 'Courses',
    },
    practice: {
      title: 'Exercices de Dactylographie Chronométrés | TypingBull',
      description: 'Entraînez-vous avec des textes chronométrés sur 12 niveaux, des phrases courtes aux longs paragraphes. Mesurez vos mots par minute et votre précision.',
      h1: 'Exercices de dactylographie avec chronomètre',
      intro: 'Douze niveaux de textes, des phrases simples aux paragraphes complets. Chaque séance affiche vos mots par minute et votre précision pour suivre vos progrès.',
      crumb: 'Entraînement',
    },
    guidelines: {
      title: 'Position des Doigts sur le Clavier : Guide | TypingBull',
      description: 'La bonne position des doigts sur le clavier : rangée de repos, posture et ergonomie, avec une carte interactive qui montre quel doigt tape chaque touche.',
      h1: 'Guide de frappe : position des doigts et posture',
      intro: 'Posez les doigts sur la rangée de repos, repérez les reliefs du F et du J et laissez chaque doigt gérer ses touches. Une carte interactive indique le bon doigt pour chaque touche.',
      crumb: 'Guide',
    },
    classroom: {
      title: 'Dactylographie en Classe : Salle en Direct | TypingBull',
      description: 'Salle de dactylo en temps réel pour enseignants : créez une salle, partagez le code et suivez la vitesse et la précision de chaque élève. Sans compte élève.',
      h1: 'Salle de dactylographie en direct pour enseignants',
      intro: 'L’enseignant crée une salle avec un code à 6 caractères et les élèves la rejoignent avec un simple prénom. Suivez en direct la progression, la vitesse et la précision de la classe.',
      crumb: 'Classe',
    },
  },
  de: {
    learn: {
      title: 'Zehnfingersystem Lernen Kostenlos: Kurs | TypingBull',
      description: 'Zehnfingersystem lernen kostenlos, Schritt für Schritt für Kinder und Erwachsene: Grundreihe, obere und untere Reihe, Großbuchstaben und Zahlen.',
      h1: 'Zehnfingersystem lernen, Lektion für Lektion',
      intro: 'Die Große Tipp-Eisenbahn ist ein kostenloser, aufbauender Kurs. Beginne mit der Grundreihe, nimm die anderen Reihen, Großbuchstaben, Zahlen und Zeichen dazu und sammle Sterne, während Tempo und Genauigkeit wachsen.',
      crumb: 'Lernen',
    },
    play: {
      title: 'Tippspiele Kostenlos für Kinder | TypingBull',
      description: 'Kostenlose Tippspiele für Kinder und Erwachsene: Lilypad Leap für Einsteiger und Neon Velocity für schnelle Tipper. Spielend Tempo und Genauigkeit steigern.',
      h1: 'Kostenlose Tippspiele für Kinder und Erwachsene',
      intro: 'Wähle ein Spiel und tippe los. Lilypad Leap ist ruhig und ideal für Anfänger; Neon Velocity belohnt schnelles, genaues Tippen.',
      crumb: 'Spiele',
    },
    practiceGround: {
      title: 'Tipp-Rennen Live gegen Andere, Kostenlos | TypingBull',
      description: 'Tritt in Echtzeit-Tipprennen gegen andere Spieler oder Bots an. Schnelles Spiel oder privater Raum mit Code. Kostenlos und ohne Anmeldung.',
      h1: 'Live-Tipprennen gegen andere Spieler',
      intro: 'Tippe denselben Text wie deine Gegner und sieh den Fortschritt aller live. Starte ein schnelles Spiel oder erstelle einen privaten Raum und teile den Code.',
      crumb: 'Tipprennen',
    },
    practice: {
      title: 'Tippen Üben: Texte mit Zeitmessung | TypingBull',
      description: 'Tippen üben mit zeitgemessenen Texten in 12 Stufen, von kurzen Sätzen bis zu langen Absätzen. Miss deine Wörter pro Minute und Genauigkeit. Kostenlos.',
      h1: 'Tippen üben mit Texten und Zeitmessung',
      intro: 'Zwölf Stufen mit Texten, von einfachen Sätzen bis zu ganzen Absätzen. Jede Runde zeigt deine Wörter pro Minute und Genauigkeit, damit du deinen Fortschritt siehst.',
      crumb: 'Üben',
    },
    guidelines: {
      title: 'Fingerhaltung auf der Tastatur: Anleitung | TypingBull',
      description: 'Die richtige Fingerhaltung im Zehnfingersystem: Grundreihe (ASDF und JKL), Sitzhaltung und Ergonomie, mit interaktiver Karte, welcher Finger welche Taste tippt.',
      h1: 'Zehnfingersystem: Fingerhaltung und Sitzhaltung',
      intro: 'Lege die Finger auf die Grundreihe, ertaste die Markierungen auf F und J und lass jeden Finger seine Tasten übernehmen. Eine interaktive Karte zeigt den richtigen Finger für jede Taste.',
      crumb: 'Anleitung',
    },
    classroom: {
      title: 'Tippen im Unterricht: Live-Klassenraum | TypingBull',
      description: 'Echtzeit-Tippraum für Lehrkräfte: Raum erstellen, Code teilen und Tempo und Genauigkeit jedes Schülers live verfolgen. Ohne Schülerkonten, kostenlos.',
      h1: 'Live-Tippraum für den Unterricht',
      intro: 'Die Lehrkraft erstellt einen Raum mit einem 6-stelligen Code, die Schüler treten nur mit einem Namen bei. Fortschritt, Tempo und Genauigkeit der ganzen Klasse sind live sichtbar.',
      crumb: 'Klassenraum',
    },
  },
  pt: {
    learn: {
      title: 'Aprender a Digitar sem Olhar: Aulas Grátis | TypingBull',
      description: 'Aprenda a digitar sem olhar o teclado com aulas grátis passo a passo para crianças e adultos: fileira base, fileiras de cima e de baixo, maiúsculas e números.',
      h1: 'Aprender a digitar sem olhar, aula por aula',
      intro: 'A Grande Ferrovia da Digitação é um curso grátis e progressivo. Comece pela fileira base, avance para as outras fileiras, maiúsculas, números e símbolos e ganhe estrelas conforme sua velocidade e precisão aumentam.',
      crumb: 'Aprender',
    },
    play: {
      title: 'Jogos de Digitação Grátis para Crianças | TypingBull',
      description: 'Jogos de digitação grátis para crianças e adultos: Lilypad Leap para iniciantes e Neon Velocity para quem digita rápido. Melhore velocidade e precisão jogando.',
      h1: 'Jogos de digitação grátis para crianças e adultos',
      intro: 'Escolha um jogo e digite para jogar. Lilypad Leap é tranquilo e ótimo para iniciantes; Neon Velocity recompensa a digitação rápida e precisa.',
      crumb: 'Jogos',
    },
    practiceGround: {
      title: 'Corrida de Digitação ao Vivo, Grátis | TypingBull',
      description: 'Dispute corridas de digitação em tempo real contra outras pessoas ou bots. Partida rápida ou sala privada com código. Grátis e sem cadastro.',
      h1: 'Corridas de digitação ao vivo',
      intro: 'Digite o mesmo texto que seus adversários e veja o progresso de todos ao vivo. Entre em uma partida rápida ou crie uma sala privada e compartilhe o código.',
      crumb: 'Corridas',
    },
    practice: {
      title: 'Treinar Digitação: Textos com Tempo | TypingBull',
      description: 'Treine digitação com textos cronometrados em 12 níveis, de frases curtas a parágrafos longos. Veja suas palavras por minuto e sua precisão. Grátis.',
      h1: 'Treinar digitação com textos e cronômetro',
      intro: 'Doze níveis de textos, de frases simples a parágrafos completos. Cada sessão mostra suas palavras por minuto e sua precisão para você acompanhar a evolução.',
      crumb: 'Treino',
    },
    guidelines: {
      title: 'Posição dos Dedos no Teclado: Guia | TypingBull',
      description: 'A posição correta dos dedos no teclado: fileira base (ASDF e JKL), postura e ergonomia, com um mapa interativo de qual dedo pressiona cada tecla.',
      h1: 'Guia de digitação: posição dos dedos e postura',
      intro: 'Apoie os dedos na fileira base, sinta as marcas do F e do J e deixe cada dedo cuidar das suas teclas. Um mapa interativo mostra o dedo certo para cada tecla.',
      crumb: 'Guia',
    },
    classroom: {
      title: 'Digitação na Sala de Aula: Aula ao Vivo | TypingBull',
      description: 'Sala de digitação em tempo real para professores: crie uma sala, compartilhe o código e acompanhe a velocidade e a precisão de cada aluno. Sem contas de aluno.',
      h1: 'Sala de digitação ao vivo para professores',
      intro: 'O professor cria uma sala com um código de 6 caracteres e os alunos entram só com o nome. Acompanhe ao vivo o progresso, a velocidade e a precisão da turma.',
      crumb: 'Sala de aula',
    },
  },
  it: {
    learn: {
      title: 'Imparare a Scrivere con 10 Dita: Lezioni | TypingBull',
      description: 'Impara a scrivere con 10 dita sulla tastiera con lezioni gratuite passo passo per bambini e adulti: fila base, file superiore e inferiore, maiuscole e numeri.',
      h1: 'Imparare a scrivere con 10 dita, lezione dopo lezione',
      intro: 'La Grande Ferrovia della Dattilografia è un corso gratuito e graduale. Parti dalla fila base, aggiungi le altre file, le maiuscole, i numeri e i simboli e guadagna stelle man mano che velocità e precisione crescono.',
      crumb: 'Impara',
    },
    play: {
      title: 'Giochi di Dattilografia per Bambini Gratis | TypingBull',
      description: 'Giochi di dattilografia gratis per bambini e adulti: Lilypad Leap per chi inizia e Neon Velocity per chi scrive veloce. Migliora velocità e precisione giocando.',
      h1: 'Giochi di dattilografia gratis per bambini e adulti',
      intro: 'Scegli un gioco e scrivi per giocare. Lilypad Leap è tranquillo e ideale per i principianti; Neon Velocity premia una scrittura veloce e precisa.',
      crumb: 'Giochi',
    },
    practiceGround: {
      title: 'Gare di Dattilografia dal Vivo, Gratis | TypingBull',
      description: 'Sfida altri giocatori o bot in gare di dattilografia in tempo reale. Partita rapida o stanza privata con codice. Gratis e senza registrazione.',
      h1: 'Gare di dattilografia dal vivo',
      intro: 'Scrivi lo stesso testo dei tuoi avversari e segui i progressi di tutti in diretta. Entra in una partita rapida o crea una stanza privata e condividi il codice.',
      crumb: 'Gare',
    },
    practice: {
      title: 'Esercizi di Dattilografia a Tempo | TypingBull',
      description: 'Esercitati con testi a tempo su 12 livelli, dalle frasi brevi ai paragrafi lunghi. Misura le parole al minuto e la precisione. Gratis, senza registrazione.',
      h1: 'Esercizi di dattilografia con testi a tempo',
      intro: 'Dodici livelli di testi, dalle frasi semplici ai paragrafi completi. Ogni sessione mostra parole al minuto e precisione, così vedi i tuoi progressi.',
      crumb: 'Esercizi',
    },
    guidelines: {
      title: 'Posizione delle Dita sulla Tastiera: Guida | TypingBull',
      description: 'La posizione corretta delle dita sulla tastiera: fila base (ASDF e JKL), postura ed ergonomia, con una mappa interattiva di quale dito preme ogni tasto.',
      h1: 'Guida alla dattilografia: posizione delle dita e postura',
      intro: 'Appoggia le dita sulla fila base, senti i rilievi su F e J e lascia che ogni dito gestisca i suoi tasti. Una mappa interattiva mostra il dito giusto per ogni tasto.',
      crumb: 'Guida',
    },
    classroom: {
      title: 'Dattilografia in Classe: Aula dal Vivo | TypingBull',
      description: 'Aula di dattilografia in tempo reale per insegnanti: crea una stanza, condividi il codice e segui velocità e precisione di ogni studente. Nessun account.',
      h1: 'Aula di dattilografia dal vivo per insegnanti',
      intro: 'L’insegnante crea una stanza con un codice di 6 caratteri e gli studenti entrano solo con il nome. Segui dal vivo progressi, velocità e precisione di tutta la classe.',
      crumb: 'Classe',
    },
  },
  ja: {
    learn: {
      title: 'ブラインドタッチ練習 無料レッスン | TypingBull',
      description: '無料のステップ式レッスンでブラインドタッチを身につけよう。ホームポジションから上段・下段、シフト、数字まで順番に練習できます。登録不要。',
      h1: 'ブラインドタッチを無料で、一歩ずつ練習',
      intro: 'タイピング大鉄道アドベンチャーは無料の段階式コースです。ホームポジションから始めて、上段・下段、シフト、数字、記号へと進み、速さと正確さに応じて星を集めます。練習はローマ字（英字キー）で行います。',
      crumb: '練習コース',
    },
    play: {
      title: 'タイピングゲーム 無料｜ローマ字練習・オンライン対戦 | TypingBull',
      description: '小学生から大人まで、登録不要で遊べる無料タイピングゲーム。ローマ字入力の練習、初心者向けLilypad Leap、スピード勝負のNeon Velocity、最大8人のオンライン対戦も。',
      h1: '小学生も楽しめる無料タイピングゲーム',
      intro: 'ゲームを選んで、キーを打って遊びましょう。Lilypad Leapはゆっくり遊べて初心者にぴったり。Neon Velocityは速く正確に打つほど高得点です。',
      crumb: 'ゲーム',
    },
    practiceGround: {
      title: 'タイピング対戦 オンライン 無料 | TypingBull',
      description: 'ほかのプレイヤーやボットとリアルタイムでタイピング対戦。クイックマッチやコード付きのプライベートルームで遊べます。無料・登録不要。',
      h1: 'リアルタイムのタイピング対戦',
      intro: '相手と同じ文章を打ち、全員の進み具合をリアルタイムで確認できます。クイックマッチに参加するか、プライベートルームを作ってコードを共有しましょう。',
      crumb: '対戦',
    },
    practice: {
      title: 'タイピング練習 無料 文章・時間計測 | TypingBull',
      description: '短い文から長い文章まで、12レベルの時間計測つきタイピング練習。1分あたりの単語数（WPM）と正確さを毎回チェックできます。無料。',
      h1: '時間計測つきの文章タイピング練習',
      intro: '簡単な文から長い段落まで、12レベルの文章を用意しています。毎回WPMと正確さが表示されるので、上達の様子がわかります。',
      crumb: '文章練習',
    },
    guidelines: {
      title: 'タッチタイピング ホームポジション解説 | TypingBull',
      description: 'タッチタイピングの正しいホームポジション、指の配置、姿勢を解説。どのキーをどの指で打つかがわかるインタラクティブなキーボード図つき。',
      h1: 'タッチタイピングのホームポジションと姿勢',
      intro: '指をホームポジション（ASDFとJKL;）に置き、FとJの突起を確かめて、それぞれの指が担当のキーを打ちます。キーボード図で各キーの正しい指を確認できます。',
      crumb: 'ガイド',
    },
    classroom: {
      title: '授業で使えるタイピング教室 無料 | TypingBull',
      description: '先生向けのリアルタイム・タイピング教室。ルームを作ってコードを共有するだけで、生徒一人ひとりの速さと正確さをライブで確認。生徒アカウント不要。',
      h1: '授業で使えるライブ・タイピング教室',
      intro: '先生が6文字のコードでルームを作り、生徒は名前だけで参加します。クラス全員の進み具合、速さ、正確さをリアルタイムで確認できます。',
      crumb: 'クラスルーム',
    },
  },
  ko: {
    learn: {
      title: '영어 타자연습 무료: 단계별 레슨 | TypingBull',
      description: '무료 단계별 레슨으로 영어 타자를 배워 보세요. 기본 자리부터 윗줄과 아랫줄, Shift, 숫자까지 차근차근 연습합니다. 가입 없이 바로 시작.',
      h1: '영어 타자연습, 한 단계씩 무료로',
      intro: '그레이트 타이핑 철도 대장정은 무료 단계별 코스입니다. 기본 자리에서 시작해 다른 줄, 대문자, 숫자, 기호로 넘어가며 속도와 정확도에 따라 별을 모읍니다.',
      crumb: '배우기',
    },
    play: {
      title: '무료 타자게임: 영어 타자연습과 타자 대결 | TypingBull',
      description: '설치·가입 없이 바로 하는 무료 타자게임. 초보자용 Lilypad Leap, 빠른 손을 위한 Neon Velocity, 최대 8명이 겨루는 실시간 타자 대결까지. 학교 컴퓨터에서도 OK.',
      h1: '무료 타자게임: 놀면서 하는 영어 타자연습',
      intro: '게임을 고르고 타자를 쳐서 플레이하세요. Lilypad Leap은 천천히 즐길 수 있어 초보자에게 좋고, Neon Velocity는 빠르고 정확한 타자를 보상합니다.',
      crumb: '게임',
    },
    practiceGround: {
      title: '실시간 타자 대결 무료 | TypingBull',
      description: '다른 사람이나 봇과 실시간 타자 대결을 펼치세요. 빠른 매칭 또는 코드로 들어가는 비공개 방. 무료이며 가입이 필요 없습니다.',
      h1: '실시간 타자 대결',
      intro: '상대와 같은 문장을 치고 모두의 진행 상황을 실시간으로 확인하세요. 빠른 매칭에 참여하거나 비공개 방을 만들어 코드를 공유할 수 있습니다.',
      crumb: '대결',
    },
    practice: {
      title: '타자 연습 사이트 무료: 시간 측정 | TypingBull',
      description: '짧은 문장부터 긴 문단까지 12단계 시간 측정 타자 연습. 분당 단어 수(WPM)와 정확도를 매번 확인할 수 있습니다. 무료.',
      h1: '시간 측정 문장 타자 연습',
      intro: '쉬운 문장부터 긴 문단까지 12단계의 글을 제공합니다. 매 연습마다 WPM과 정확도가 표시되어 실력이 느는 것을 볼 수 있습니다.',
      crumb: '문장 연습',
    },
    guidelines: {
      title: '타자 손가락 위치와 자세 가이드 | TypingBull',
      description: '올바른 타자 손가락 위치와 기본 자리(ASDF, JKL;), 자세와 인체공학을 알아보세요. 어떤 손가락이 어떤 키를 치는지 보여 주는 키보드 지도 포함.',
      h1: '타자 손가락 위치와 바른 자세',
      intro: '손가락을 기본 자리에 올리고 F와 J의 돌기를 확인한 뒤, 각 손가락이 맡은 키를 칩니다. 키보드 지도에서 키마다 맞는 손가락을 확인할 수 있습니다.',
      crumb: '가이드',
    },
    classroom: {
      title: '수업용 타자 교실 무료 | TypingBull',
      description: '선생님을 위한 실시간 타자 교실. 방을 만들고 코드를 공유하면 학생마다 속도와 정확도를 실시간으로 볼 수 있습니다. 학생 계정 필요 없음.',
      h1: '수업에서 쓰는 실시간 타자 교실',
      intro: '선생님이 6자리 코드로 방을 만들고 학생은 이름만으로 참여합니다. 반 전체의 진행 상황, 속도, 정확도를 실시간으로 확인하세요.',
      crumb: '교실',
    },
  },
  hi: {
    learn: {
      title: 'Typing Sikhe Free: टाइपिंग सीखें, स्टेप वाइज़ | TypingBull',
      description: 'मुफ़्त स्टेप-बाय-स्टेप पाठों से टच टाइपिंग सीखें: होम रो, ऊपर और नीचे की पंक्ति, Shift और नंबर। बच्चों और बड़ों के लिए, बिना साइन-अप।',
      h1: 'टाइपिंग सीखें, एक पाठ एक बार में',
      intro: 'महान टाइपिंग रेलवे यात्रा एक मुफ़्त, क्रमबद्ध कोर्स है। होम रो से शुरू करें, फिर बाकी पंक्तियाँ, कैपिटल अक्षर, नंबर और चिह्न जोड़ें, और स्पीड व सटीकता बढ़ने पर स्टार कमाएँ। अभ्यास अंग्रेज़ी कीबोर्ड पर होता है।',
      crumb: 'सीखें',
    },
    play: {
      title: 'बच्चों के लिए मुफ़्त टाइपिंग गेम | TypingBull',
      description: 'बच्चों और बड़ों के लिए मुफ़्त टाइपिंग गेम: शुरुआत के लिए Lilypad Leap और तेज़ टाइप करने वालों के लिए Neon Velocity। खेलते हुए स्पीड बढ़ाएँ।',
      h1: 'बच्चों और बड़ों के लिए मुफ़्त टाइपिंग गेम',
      intro: 'कोई गेम चुनें और टाइप करके खेलें। Lilypad Leap आराम से खेला जाता है और शुरुआत के लिए अच्छा है; Neon Velocity तेज़ और सही टाइपिंग पर इनाम देता है।',
      crumb: 'गेम',
    },
    practiceGround: {
      title: 'लाइव टाइपिंग रेस मुफ़्त | TypingBull',
      description: 'दूसरे खिलाड़ियों या बॉट्स के साथ रियल-टाइम टाइपिंग रेस करें। क्विक मैच या कोड वाला प्राइवेट रूम। मुफ़्त और बिना साइन-अप।',
      h1: 'लाइव टाइपिंग रेस',
      intro: 'अपने प्रतिद्वंद्वियों जैसा ही टेक्स्ट टाइप करें और सबकी प्रगति लाइव देखें। क्विक मैच में जुड़ें या प्राइवेट रूम बनाकर कोड शेयर करें।',
      crumb: 'रेस',
    },
    practice: {
      title: 'Typing Practice Paragraph: टाइमर के साथ | TypingBull',
      description: '12 लेवल में टाइमर वाले typing practice paragraph, छोटे वाक्यों से लंबे पैराग्राफ़ तक। अपनी WPM स्पीड और सटीकता देखें। मुफ़्त।',
      h1: 'टाइमर के साथ typing practice paragraph',
      intro: 'आसान वाक्यों से पूरे पैराग्राफ़ तक, 12 लेवल के टेक्स्ट। हर सेशन आपकी WPM और सटीकता दिखाता है ताकि आप अपनी प्रगति देख सकें।',
      crumb: 'अभ्यास',
    },
    guidelines: {
      title: 'टाइपिंग में उंगलियों की सही जगह: गाइड | TypingBull',
      description: 'टच टाइपिंग में उंगलियों की सही जगह, होम रो (ASDF और JKL;), बैठने का तरीका और एर्गोनॉमिक्स। इंटरैक्टिव कीबोर्ड मैप बताता है कौन-सी उंगली कौन-सी की दबाए।',
      h1: 'टाइपिंग गाइड: उंगलियों की जगह और बैठने का तरीका',
      intro: 'उंगलियाँ होम रो पर रखें, F और J के उभार महसूस करें और हर उंगली को उसकी कीज़ सँभालने दें। इंटरैक्टिव मैप हर की के लिए सही उंगली दिखाता है।',
      crumb: 'गाइड',
    },
    classroom: {
      title: 'क्लास के लिए लाइव टाइपिंग क्लासरूम | TypingBull',
      description: 'शिक्षकों के लिए रियल-टाइम टाइपिंग क्लासरूम: रूम बनाएँ, कोड शेयर करें और हर विद्यार्थी की स्पीड व सटीकता लाइव देखें। विद्यार्थी खाते की ज़रूरत नहीं।',
      h1: 'शिक्षकों के लिए लाइव टाइपिंग क्लासरूम',
      intro: 'शिक्षक 6 अक्षरों के कोड से रूम बनाते हैं और विद्यार्थी सिर्फ़ नाम डालकर जुड़ते हैं। पूरी क्लास की प्रगति, स्पीड और सटीकता लाइव देखें।',
      crumb: 'क्लासरूम',
    },
  },
};

/** Title, description, H1 and intro for a page in the given language, falling back to English. */
export function routeMetaFor(key: LocalizedRouteKey, lang: SupportedLocale) {
  const en = ROUTE_META[key];
  if (lang === 'en') return { ...en, crumb: en.h1 };
  if (key === 'typingTest') return { ...en, ...speedPagesText(lang).testMeta };
  if (key === 'averageTypingSpeed') return { ...en, ...speedPagesText(lang).speedMeta };
  return { ...en, ...LOCALIZED_ROUTE_META[lang][key] };
}

/** Paths that exist in every language: the home page plus the localized sub-pages. */
export const LOCALIZED_SUBPATHS: string[] = Object.values(LOCALIZED_PATHS);
