/**
 * Long-form articles at /articles/<slug>/ (English) and /<lang>/articles/<slug>/.
 * Used by the React pages and by scripts/prerender-seo.mjs, so keep this file data-only.
 * Facts about TypingBull must match the product (see tests/articles.test.ts); outside figures name their source.
 */
import type { SupportedLocale } from '../i18n/ui';

export interface ArticleSection {
  h2: string;
  paragraphs: string[];
}

export interface Article {
  slug: string;
  lang: SupportedLocale;
  title: string;
  description: string;
  h1: string;
  intro: string;
  datePublished: string;
  sections: ArticleSection[];
  faq: { question: string; answer: string }[];
  /** Internal links shown under the article: [path without language prefix, label]. */
  related: [string, string][];
}

export const ARTICLES: Article[] = [
  {
    slug: 'how-to-type-faster',
    lang: 'en',
    title: 'How to Type Faster: 9 Habits That Raise WPM',
    description:
      'Nine practical habits that make you type faster: home row, no looking, accuracy first, short daily practice and how to track your WPM. Free tools included.',
    h1: 'How to type faster: 9 habits that raise your WPM',
    intro:
      'Typing faster is not about moving your fingers harder. It comes from a few habits that remove wasted motion and second-guessing. Here are the nine that make the biggest difference, in the order to build them.',
    datePublished: '2026-12-18',
    sections: [
      {
        h2: '1. Measure where you are today',
        paragraphs: [
          'Take a one-minute typing test before you change anything, and write down two numbers: words per minute (WPM) and accuracy. You need a starting point to know whether a habit is working.',
          'Re-test once a week, not every day. Daily speed swings a lot with sleep and mood; a weekly number shows the real trend.',
        ],
      },
      {
        h2: '2. Start every line from the home row',
        paragraphs: [
          'Rest your left fingers on A, S, D and F and your right fingers on J, K, L and the semicolon. The small bumps on F and J let you find this position without looking.',
          'Every key has one finger that owns it. Fingers should travel out from the home row and come straight back. Typists who "hunt" with two or three fingers hit a ceiling because each finger has to cover too much of the keyboard.',
        ],
      },
      {
        h2: '3. Stop looking at the keyboard',
        paragraphs: [
          'Looking down breaks your reading rhythm: eyes go to the keys, back to the screen, and find their place again. That switch costs more time than the keystrokes themselves.',
          'It feels slower for the first week or two. Accept that dip. Speed built on looking stops growing; speed built on touch typing keeps climbing.',
        ],
      },
      {
        h2: '4. Aim for accuracy before speed',
        paragraphs: [
          'Most WPM scores count only correct characters, and every mistake also costs the time to notice it and press Backspace. A typist at 96% accuracy is usually faster in real work than one at 88% who looks quicker.',
          'A good rule: hold 95% accuracy or better at your current pace, then push the pace a little. If accuracy drops below that, slow down again.',
        ],
      },
      {
        h2: '5. Practise little and often',
        paragraphs: [
          'Ten to fifteen minutes a day beats one long session a week. Typing is a motor skill, and motor skills settle in between sessions, especially after sleep.',
          'Stop while you still feel sharp. Practising tired mostly rehearses mistakes.',
        ],
      },
      {
        h2: '6. Drill your weakest keys',
        paragraphs: [
          'Almost everyone has a handful of keys that slow them down: often the top-row numbers, punctuation, and letters reached by the little fingers. Find yours from your error list and practise words that use them.',
          'Short, focused drills on those keys raise your average faster than typing more of what you already do well.',
        ],
      },
      {
        h2: '7. Type in words, not letters',
        paragraphs: [
          'Beginners think letter by letter. Faster typists see common words and letter pairs (the, and, ing, tion) as one movement. This comes naturally with practice on real text instead of random letter strings.',
        ],
      },
      {
        h2: '8. Keep a steady rhythm',
        paragraphs: [
          'Bursts of speed followed by pauses are slower overall than an even pace. Try to make each keystroke land at the same tempo, including on hard letters. Rhythm first, then raise the tempo.',
        ],
      },
      {
        h2: '9. Sit so your hands can relax',
        paragraphs: [
          'Sit with your feet flat, elbows roughly at a right angle and wrists floating rather than resting on the desk edge. Tense shoulders and bent wrists slow you down and tire you out sooner.',
        ],
      },
      {
        h2: 'How fast can you expect to improve?',
        paragraphs: [
          'It depends on where you start and how often you practise. Learners switching from hunt-and-peck to touch typing usually drop in speed at first, then pass their old speed within a few weeks of daily practice. After that, gains of a few WPM per month are normal.',
          'For a sense of scale, a large study by researchers at Aalto University and the University of Cambridge (Dhakal et al., 2018) measured about 168,000 volunteers on a physical keyboard and found an average of roughly 52 WPM.',
        ],
      },
    ],
    faq: [
      {
        question: 'How long does it take to learn to type faster?',
        answer:
          'With 10 to 15 minutes of practice a day, most people get used to touch typing in two to four weeks and then keep improving by a few WPM a month.',
      },
      {
        question: 'Is accuracy or speed more important?',
        answer:
          'Accuracy. Most tests count only correct characters, and fixing errors takes time. Hold about 95% accuracy, then increase speed.',
      },
      {
        question: 'Do typing games help you type faster?',
        answer:
          'Yes, if you use the correct fingers while you play. Games make daily practice easier to keep up, which is what raises speed over time.',
      },
    ],
    related: [
      ['/typing-test/', 'Take the free typing test'],
      ['/average-typing-speed/', 'Average typing speed: what is a good WPM?'],
      ['/learn/', 'Step-by-step touch typing lessons'],
      ['/guidelines/', 'Finger placement and posture guide'],
    ],
  },
  {
    slug: 'how-wpm-is-calculated',
    lang: 'en',
    title: 'How WPM Is Calculated: Gross vs Net WPM',
    description:
      'What words per minute really measures: why a word is 5 characters, the gross and net WPM formulas, accuracy, CPM and keystrokes per hour, with worked examples.',
    h1: 'How WPM is calculated: gross vs net words per minute',
    intro:
      'Words per minute (WPM) is the standard way to measure typing speed, but two tests can give different numbers for the same typing. This guide explains the formulas behind the score so you know what your number means.',
    datePublished: '2026-12-18',
    sections: [
      {
        h2: 'A "word" is five characters',
        paragraphs: [
          'Real words vary in length, so typing tests use a standard word of five characters, counting spaces and punctuation. Typing "the cat sat" (11 characters including spaces) counts as 2.2 words.',
          'This keeps scores comparable: someone typing long technical words gets the same credit per keystroke as someone typing short ones.',
        ],
      },
      {
        h2: 'Gross WPM: raw speed',
        paragraphs: [
          'Gross WPM ignores mistakes: gross WPM = (all characters typed ÷ 5) ÷ minutes.',
          'Example: you type 300 characters in one minute. 300 ÷ 5 = 60, so your gross speed is 60 WPM, whatever your errors.',
        ],
      },
      {
        h2: 'Net WPM: speed that counts errors',
        paragraphs: [
          'Net WPM takes mistakes into account. One common formula subtracts uncorrected errors: net WPM = gross WPM − (uncorrected errors ÷ minutes).',
          'Another approach, used by many online tests, counts only correct characters: net WPM = (correct characters ÷ 5) ÷ minutes. In the example above, if 285 of the 300 characters were correct, net speed is 285 ÷ 5 = 57 WPM.',
          'The TypingBull typing test uses the correct-characters method, so the number you see already has your mistakes taken out.',
        ],
      },
      {
        h2: 'Accuracy',
        paragraphs: [
          'Accuracy is the share of characters typed correctly: accuracy = correct characters ÷ total characters × 100. In the example, 285 ÷ 300 = 95%.',
          'Read speed and accuracy together. 70 WPM at 85% accuracy usually means a lot of time spent fixing text in real work.',
        ],
      },
      {
        h2: 'CPM and keystrokes per hour',
        paragraphs: [
          'Characters per minute (CPM) is WPM without the division by five: 60 WPM equals 300 CPM. Some tests, especially outside English, report CPM because word lengths differ between languages.',
          'Keystrokes per hour (KPH), sometimes called key depressions per hour, is common in data-entry and government exams. Because one word is five keystrokes and an hour is 60 minutes, 1 WPM ≈ 300 KPH, so 40 WPM ≈ 12,000 KPH.',
        ],
      },
      {
        h2: 'Why your score changes between tests',
        paragraphs: [
          'Different tests use different text, durations and error rules. Short tests (30 seconds) often give higher numbers than five-minute tests because you have less time to tire or lose focus. Text full of numbers and punctuation scores lower than plain common words.',
          'For tracking progress, use the same test and duration each time and compare your weekly average.',
        ],
      },
      {
        h2: 'What is a normal score?',
        paragraphs: [
          'In a study of about 168,000 volunteers typing on physical keyboards (Dhakal et al., 2018), the average was roughly 52 WPM. A follow-up study of about 37,000 volunteers on phones (Palin et al., 2019) found an average of about 36 WPM.',
        ],
      },
    ],
    faq: [
      {
        question: 'Why is a word counted as five characters?',
        answer:
          'It is a standard that makes scores comparable regardless of which words you typed. Spaces and punctuation count as characters.',
      },
      {
        question: 'What is the difference between gross and net WPM?',
        answer:
          'Gross WPM counts every character you typed. Net WPM removes errors, either by subtracting them or by counting only correct characters.',
      },
      {
        question: 'How do I convert WPM to keystrokes per hour?',
        answer: 'Multiply by 300. For example, 35 WPM is about 10,500 keystrokes per hour.',
      },
    ],
    related: [
      ['/typing-test/', 'Check your WPM now'],
      ['/average-typing-speed/', 'See average WPM by level'],
      ['/articles/how-to-type-faster/', 'How to type faster'],
    ],
  },
  {
    slug: 'typing-speed-goals-for-kids',
    lang: 'en',
    title: 'Typing Speed Goals for Kids by Grade',
    description:
      'Realistic typing speed goals for children by grade, why accuracy comes first, and a simple weekly plan for parents and teachers. Free lessons and games.',
    h1: 'Typing speed goals for kids by grade',
    intro:
      'Parents and teachers often ask how fast a child should type. There is no official standard, so the goals below are practical targets based on how typing skill usually develops. Use them as a guide, not a test to pass.',
    datePublished: '2026-12-18',
    sections: [
      {
        h2: 'Accuracy comes before any speed goal',
        paragraphs: [
          'For young typists, using the right finger for each key matters far more than speed. A child who types 12 WPM with correct fingers will overtake one who types 20 WPM with two fingers.',
          'Aim for 90% accuracy or better at every stage before raising a speed target.',
        ],
      },
      {
        h2: 'Suggested goals by grade',
        paragraphs: [
          'Grades 1–2 (ages 6–8): learn the home row and where each finger sits. Speed is not the goal yet; 5–10 WPM with correct fingers is a great start.',
          'Grades 3–4 (ages 8–10): about 10–20 WPM, typing short sentences without looking at the keys.',
          'Grades 5–6 (ages 10–12): about 20–30 WPM. This is when typing starts to be faster than handwriting for schoolwork.',
          'Grades 7–8 (ages 12–14): about 30–40 WPM, including capital letters, punctuation and numbers.',
          'Grade 9 and up (ages 14+): 40 WPM or more, close to the adult average.',
          'These ranges are TypingBull suggestions, not research norms. Children vary widely, and hand size, reading level and practice time all play a part.',
        ],
      },
      {
        h2: 'Why touch typing is worth teaching early',
        paragraphs: [
          'More schoolwork and many tests now happen on a computer. When typing is automatic, children can think about what they are writing instead of where the letters are.',
          'Habits also set early. Unlearning hunt-and-peck at 14 is harder than learning the home row at 8.',
        ],
      },
      {
        h2: 'A simple weekly plan',
        paragraphs: [
          'Keep sessions short: 10 minutes on four or five days a week works better than one long session. Start each session with a structured lesson, then finish with a typing game as a reward.',
          'Check progress with a one-minute typing test once a week and celebrate accuracy improvements as much as speed.',
          'TypingBull lessons run from the home row through the full keyboard in 685 short lessons, and the games (Lilypad Leap for beginners, Neon Velocity for faster typists) need no download and no account.',
        ],
      },
      {
        h2: 'For teachers: practising as a class',
        paragraphs: [
          'TypingBull Classroom lets a teacher open a live session, share a room code, and watch every student’s speed and accuracy in real time. Students join with the code and a name; they do not need accounts or email addresses.',
        ],
      },
    ],
    faq: [
      {
        question: 'What is a good typing speed for a 10-year-old?',
        answer:
          'Around 15–25 WPM with correct fingers and 90% accuracy is a solid goal for most 10-year-olds. Accuracy matters more than the number.',
      },
      {
        question: 'At what age should kids learn to type?',
        answer:
          'Many children are ready around ages 6 to 8, when they can read simple words and their hands span the home row. Start with short, playful sessions.',
      },
      {
        question: 'Are there free typing games for kids?',
        answer:
          'Yes. TypingBull’s typing games are free, run in the browser and need no account, so they also work on school computers and Chromebooks.',
      },
    ],
    related: [
      ['/learn/', 'Free typing lessons for kids'],
      ['/play/', 'Typing games for kids'],
      ['/classroom/', 'Live typing classroom for teachers'],
      ['/typing-test/', 'One-minute typing test'],
    ],
  },
  {
    slug: 'typing-games-for-school',
    lang: 'ja',
    title: '学校の授業で使える無料タイピングゲーム｜登録不要',
    description:
      '登録不要・ダウンロード不要で、学校のパソコンやChromebookのブラウザで遊べる無料タイピングゲーム。ローマ字入力の練習、授業での使い方、先生向けのクラス機能を紹介します。',
    h1: '学校の授業で使える無料タイピングゲーム',
    intro:
      'タイピングの授業や休み時間の練習に使える、無料のタイピングゲームを探している先生や保護者の方へ。TypingBullはブラウザだけで動き、アカウント登録もインストールも必要ありません。',
    datePublished: '2026-12-18',
    sections: [
      {
        h2: 'ブラウザだけで遊べる',
        paragraphs: [
          'TypingBullのゲームはChromeやEdgeなどのブラウザで動くので、学校のパソコンやChromebookでもすぐに始められます。ソフトのインストールや生徒のアカウント作成は不要です。',
          'ただし、学校のフィルタリング設定は学校ごとに異なります。つながらない場合は、情報担当の先生に typingbull.com の利用を確認してください。',
        ],
      },
      {
        h2: 'ローマ字入力の練習になるゲーム',
        paragraphs: [
          '日本語で遊ぶと、「inu」「neko」「yama」のような身近な言葉をローマ字で打ちます。ローマ字入力に慣れたい小学生にぴったりです。',
          'Lilypad Leap（リリーパッド・リープ）は初心者向けのゲームで、5つのレベルがあります。正確に打つとカエルが葉っぱを跳んで進み、急かされずに練習できます。速く打てるようになったら、スピード重視のNeon Velocity（ネオン・ベロシティ）に挑戦しましょう。',
        ],
      },
      {
        h2: '授業での使い方',
        paragraphs: [
          'おすすめは「レッスン10分＋ゲーム5分」です。最初にホームポジションと正しい指づかいをレッスンで練習し、最後にゲームで楽しく仕上げます。',
          '週に一度、1分間のタイピングテストで速さと正確さを記録すると、上達が目に見えてやる気につながります。速さより先に、正確さ90%以上を目標にしましょう。',
        ],
      },
      {
        h2: '先生向け：クラスで一斉に練習できる',
        paragraphs: [
          'TypingBullクラスルームでは、先生がセッションを作ってルームコードを伝えるだけで、生徒全員がすぐに参加できます。生徒はコードと名前を入れるだけで、メールアドレスやアカウントは必要ありません。',
          '練習中は、一人ひとりの速さ（WPM）と正確さがリアルタイムで先生の画面に表示されます。',
        ],
      },
      {
        h2: 'みんなで対戦もできる',
        paragraphs: [
          'Practice Groundでは、5文字のコードを共有して2〜8人でタイピングレースができます。友だちとの対戦は、練習を続けるよいきっかけになります。',
        ],
      },
    ],
    faq: [
      {
        question: '本当に無料ですか？',
        answer: 'はい。レッスン、ゲーム、タイピングテストは無料で、登録なしで使えます。',
      },
      {
        question: '学校のパソコンやChromebookで使えますか？',
        answer:
          'はい。ブラウザだけで動くのでインストールは不要です。学校のフィルタリング設定によってはアクセスできない場合があるので、その場合は情報担当の先生に確認してください。',
      },
      {
        question: '何年生から使えますか？',
        answer:
          'ローマ字を習い始める小学3年生ごろからがおすすめです。ひらがなの読みができれば、ゲームで楽しくローマ字入力に慣れることができます。',
      },
    ],
    related: [
      ['/play/', '無料タイピングゲームで遊ぶ'],
      ['/learn/', 'ブラインドタッチのレッスン'],
      ['/typing-test/', '1分間タイピングテスト'],
      ['/classroom/', '先生向けタイピングクラスルーム'],
    ],
  },
];

/** The article's URL path: /articles/<slug>/ in English, /<lang>/articles/<slug>/ otherwise. */
export const articlePath = (a: Pick<Article, 'slug' | 'lang'>) =>
  `${a.lang === 'en' ? '' : `/${a.lang}`}/articles/${a.slug}/`;

export const articleBySlug = (slug: string) => ARTICLES.find((a) => a.slug === slug);
