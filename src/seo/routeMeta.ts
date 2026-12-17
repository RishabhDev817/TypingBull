/**
 * Single source of truth for the SEO title/description of each indexable route.
 * Used by the pages (client-side, via usePageSEO) AND by scripts/prerender-seo.mjs,
 * which bakes the same values into static HTML so crawlers that do not run
 * JavaScript, and link-preview bots, see correct tags for every URL.
 *
 * Keep titles <= 60 characters and descriptions <= 160 so Google does not truncate.
 */
export interface RouteMeta {
  /** Canonical path, with trailing slash. */
  path: string;
  title: string;
  description: string;
  /** Short heading + intro used as crawlable fallback content. */
  h1: string;
  intro: string;
}

export const ROUTE_META = {
  learn: {
    path: '/learn/',
    title: 'Learn Typing Free: Touch Typing Lessons | TypingBull',
    description:
      'Learn typing free with step-by-step touch typing lessons for kids and adults: home row, top row, shift, numbers and more. Earn stars and track your WPM.',
    h1: 'Learn typing free, one touch typing lesson at a time',
    intro:
      'The Great Typing Railway is a structured, free touch typing course. Start with the home row, then add upper and lower rows, shift, numbers and symbols, earning stars as your speed and accuracy grow.',
  },
  play: {
    path: '/play/',
    title: 'Typing Games for Kids Free: Online Arcade | TypingBull',
    description:
      'Free typing games for kids and adults: Lilypad Leap for young typists and Neon Velocity for fast typists. Build speed and accuracy while you play.',
    h1: 'Free typing games for kids and adults',
    intro:
      'Pick an arcade mode and type to play. Lilypad Leap is gentle and great for beginners; Neon Velocity rewards fast, accurate typing with a highway-speed rush.',
  },
  practiceGround: {
    path: '/practice-ground/',
    title: 'Multiplayer Typing Race — Race Live Players | TypingBull',
    description:
      'Race real players in live multiplayer typing races, or play a quick match against bots. Create a private room with a code to challenge friends or classmates.',
    h1: 'Practice Ground: live multiplayer typing races',
    intro:
      'Jump into Quick Match, or create a private room and share the 5-character code. Everyone types the same passage after a 3-2-1 countdown, with live progress bars and WPM for each racer.',
  },
  practice: {
    path: '/practice/',
    title: 'Typing Practice Paragraphs: Timed WPM Drills | TypingBull',
    description:
      'Free typing practice paragraphs across 12 levels, from short stories to essays and code. Type timed passages and see your WPM and accuracy instantly.',
    h1: 'Typing practice paragraphs with live WPM',
    intro:
      'Work through 12 difficulty tiers of timed passages, from fables to essays and code, and see words per minute and accuracy as you type.',
  },
  guidelines: {
    path: '/guidelines/',
    title: 'Touch Typing Guide: Finger Placement & Posture | TypingBull',
    description:
      'Learn correct touch typing technique: home row finger placement, posture and ergonomics, plus an interactive keyboard map of which finger types each key.',
    h1: 'Touch typing guide: finger placement and posture',
    intro:
      'Rest your fingers on the home row (ASDF and JKL;), feel the bumps on F and J, and let each finger own its keys. An interactive map shows the correct finger for every key.',
  },
  typingTest: {
    path: '/typing-test/',
    title: 'Free Typing Test: Check Your WPM in 1 Minute | TypingBull',
    description:
      'Take a free online typing test. Choose 30 seconds to 5 minutes, see your words per minute and accuracy instantly, and find out how you compare. No signup.',
    h1: 'Free typing test: check your WPM and accuracy',
    intro:
      'Pick a test length, type the words shown, and get your net words per minute and accuracy as soon as the timer ends. No account is needed and nothing leaves your device.',
  },
  averageTypingSpeed: {
    path: '/average-typing-speed/',
    title: 'Average Typing Speed: What Is a Good WPM? | TypingBull',
    description:
      'What is a good typing speed? See average WPM for beginners to experts, targets for jobs like data entry, and how to improve. Check your own speed free.',
    h1: 'Average typing speed: what is a good WPM?',
    intro:
      'Most adults type around 40 words per minute, while professional roles often expect 50 to 70. See where each speed band sits, what jobs usually ask for, and how to get faster.',
  },
  classroom: {
    path: '/classroom/',
    title: 'Typing Classroom for Teachers: Live and Free | TypingBull',
    description:
      'A live typing classroom for teachers: create a room, share the code, and watch each student’s speed and accuracy in real time. No student accounts needed.',
    h1: 'Live typing classroom for teachers',
    intro:
      'The teacher creates a room with a 6-character code and students join with just a name. Follow the whole class’s progress, speed and accuracy live.',
  },
} satisfies Record<string, RouteMeta>;
