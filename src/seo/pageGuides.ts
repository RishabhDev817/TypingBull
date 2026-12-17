/**
 * Searcher-focused guide copy and FAQs for the English landing pages.
 * Rendered on the page itself (components/PageGuide.tsx) and baked into the pre-rendered HTML
 * with FAQPage JSON-LD by scripts/prerender-seo.mjs, so crawlers with and without JavaScript
 * see the same text.
 *
 * Every number here comes from the code: 25 chapters / 685 lessons (data/curriculum.ts),
 * 5 Lilypad Leap levels (game/lilypad/lilypadData.ts), 12 practice levels (data/practiceLevels.ts),
 * 5-character race codes for 2 to 8 players (server/multiplayer). Update both if they change.
 */
import type { FaqItem } from './pageFaqs.ts';

export interface PageGuide {
  sections: { h2: string; text: string }[];
  faqHeading: string;
  faq: FaqItem[];
}

export type GuideKey = 'learn' | 'play' | 'practice' | 'guidelines' | 'practiceGround';
export type PageGuides = Record<GuideKey, PageGuide>;

export const PAGE_GUIDES: PageGuides = {
  learn: {
    sections: [
      {
        h2: 'A free touch typing course, from the home row up',
        text:
          'The course has 685 short lessons in 25 chapters. It starts with your fingers resting on the home row (ASDF and JKL;), then adds the top row, the bottom row, the Shift key, numbers and symbols, one new reach at a time. Each lesson takes a minute or two, and you earn up to three stars for speed and accuracy before moving on.',
      },
      {
        h2: 'Who the lessons are for',
        text:
          'Children who are learning the keyboard for the first time, adults who type with two fingers and want to stop looking down, and anyone returning to typing after a break. You start at lesson 1, and you can replay any earlier lesson whenever a key feels shaky.',
      },
      {
        h2: 'How to get the most out of each lesson',
        text:
          'Keep your eyes on the screen, not the keys. Go slowly enough to stay above 95% accuracy, because speed comes once your fingers stop correcting mistakes. Ten to fifteen minutes a day works better than one long session a week. Your progress saves in your browser, and a progress code lets you move it to another device without an account.',
      },
    ],
    faqHeading: 'Learning to type: common questions',
    faq: [
      {
        question: 'How long does it take to learn touch typing?',
        answer:
          'Most people know where every letter is after two to four weeks of 15 minutes a day. Reaching your old speed without looking takes a little longer, and from there speed keeps rising with regular practice.',
      },
      {
        question: 'What age should kids start learning to type?',
        answer:
          'Many children are ready around age 6 to 8, once their hands can rest on the home row comfortably. Short lessons and games work best for young learners. Older children and teenagers can follow the full course from lesson 1.',
      },
      {
        question: 'Is the typing course really free?',
        answer:
          'Yes. Every lesson, game and typing test on TypingBull is free, with no sign-up. Your progress is stored in your own browser.',
      },
      {
        question: 'Should I learn on a laptop or a separate keyboard?',
        answer:
          'Either works. Use the keyboard you type on most, so the muscle memory carries over. The lessons need a physical keyboard; a phone or tablet touch screen is not enough.',
      },
      {
        question: 'What should I do after finishing the lessons?',
        answer:
          'Keep your speed growing with timed practice paragraphs, take the typing test once a week to track your WPM, and race other players for fun practice.',
      },
    ],
  },

  play: {
    sections: [
      {
        h2: 'Typing games that build real keyboard skill',
        text:
          'Every game on this page is played with the keyboard, so each round is practice. Lilypad Leap is made for young or new typists: type the word on the next lily pad and the frog jumps across the lake, over 5 levels that grow from short words to longer ones. Neon Velocity is for faster typists: words fall down neon lanes, and you clear them by typing before they reach the bottom, building score multipliers with clean streaks.',
      },
      {
        h2: 'Which game to pick',
        text:
          'If you still look at the keys, start with Lilypad Leap. It rewards accuracy and never rushes you. If you can type without looking and want to push your speed, play Neon Velocity. To play against other people, open Practice Ground for live typing races with up to 8 players.',
      },
      {
        h2: 'Games for the classroom and at home',
        text:
          'The games run in any modern browser on a computer or Chromebook, with no download and no account, so they work on school machines. They are a good reward after a lesson, or a quick warm-up at the start of class.',
      },
    ],
    faqHeading: 'Typing games: common questions',
    faq: [
      {
        question: 'Are typing games good for learning to type?',
        answer:
          'Yes, as long as you use the right fingers. Games make daily practice something kids want to do. Pair them with structured lessons so the correct finger for each key becomes a habit.',
      },
      {
        question: 'What is the best typing game for kids?',
        answer:
          'For beginners, a slow game that rewards accuracy, like Lilypad Leap, works best. Fast-paced games are better once a child can type without looking at the keys.',
      },
      {
        question: 'Do the typing games cost anything or need a download?',
        answer: 'No. All TypingBull games are free and run in your browser, with no download and no sign-up.',
      },
      {
        question: 'Can I play typing games on a tablet or phone?',
        answer:
          'The games are built for a physical keyboard. A tablet with a keyboard attached works; touch-screen typing does not build the same finger memory.',
      },
    ],
  },

  practice: {
    sections: [
      {
        h2: 'Typing practice paragraphs for every level',
        text:
          'Practice uses real passages instead of random letters, across 12 levels. Early levels are short, simple stories. Later levels add longer sentences, punctuation, names and harder vocabulary, ending with stamina essays that test whether you can hold your speed for several minutes.',
      },
      {
        h2: 'What your results mean',
        text:
          'You see words per minute (WPM) and accuracy as you type. WPM counts every five characters as one word. Accuracy is the share of key presses that were correct. Aim for 95% accuracy or better first: a fast run full of mistakes builds habits you will have to unlearn.',
      },
      {
        h2: 'A simple practice routine',
        text:
          'Warm up with one easy passage, then type two or three at your current level, and finish with one level higher. Repeat a passage you found hard on the next day. Check your speed with the typing test about once a week rather than after every run, so you see the real trend.',
      },
    ],
    faqHeading: 'Typing practice: common questions',
    faq: [
      {
        question: 'How can I practise typing to get faster?',
        answer:
          'Type real paragraphs for 15 to 20 minutes a day, keep accuracy above 95%, and move up a level only when a passage feels comfortable. Speed follows accuracy.',
      },
      {
        question: 'How long should I practise typing each day?',
        answer: 'Ten to twenty minutes of focused practice a day is enough for steady progress. Short daily sessions beat long weekly ones.',
      },
      {
        question: 'Why practise with paragraphs instead of single words?',
        answer:
          'Paragraphs include punctuation, capital letters and the word patterns you type in real life, so the speed you build carries over to emails, essays and code.',
      },
      {
        question: 'Do I need an account to save my practice?',
        answer: 'No. Results save in your browser, and you can copy a progress code to move them to another device.',
      },
    ],
  },

  guidelines: {
    sections: [
      {
        h2: 'Home row finger placement',
        text:
          'Rest your left fingers on A, S, D and F and your right fingers on J, K, L and the semicolon. Your thumbs share the space bar. The small bumps on F and J let your index fingers find the home row without looking. Every reach starts from here and returns here.',
      },
      {
        h2: 'Which finger types which key',
        text:
          'Each finger owns a column of keys. Your index fingers cover two columns each: F, G, R, T, V and B on the left, and J, H, U, Y, M and N on the right. Middle fingers take D, E and C, and K, I and the comma. Ring fingers take S, W and X, and L, O and the period. Little fingers handle A, Q, Z, the semicolon, P, the slash and the Shift keys. The interactive keyboard map on this page shows the finger for every key.',
      },
      {
        h2: 'Posture and ergonomics',
        text:
          'Sit upright with your feet flat and your screen at eye level. Keep your elbows near a right angle and your wrists straight and slightly raised, not resting on the desk while you type. Press keys lightly. Take a short break every 20 to 30 minutes to relax your hands and eyes.',
      },
      {
        h2: 'Common mistakes to avoid',
        text:
          'Looking down at the keys, using one finger for keys that belong to another, and pressing Shift with the same hand as the letter. Fix these early. Slowing down is fine; the right finger matters more than speed at the start.',
      },
    ],
    faqHeading: 'Touch typing technique: common questions',
    faq: [
      {
        question: 'Why are there bumps on the F and J keys?',
        answer:
          'They mark the home row. Your index fingers rest on F and J, so you can find your starting position by touch without looking at the keyboard.',
      },
      {
        question: 'Which hand presses the space bar?',
        answer: 'Either thumb. Most people use the thumb of their stronger hand; pick one and keep it consistent.',
      },
      {
        question: 'How do I stop looking at the keyboard?',
        answer:
          'Learn the home row first and return to it after every key. Go slowly enough that you can find keys by feel, and practise for a few minutes every day. After a couple of weeks you will rarely need to look.',
      },
      {
        question: 'Which Shift key should I use?',
        answer:
          'Use the Shift key on the opposite side from the letter. For a capital A, hold the right Shift with your right little finger; for a capital J, use the left Shift.',
      },
    ],
  },

  practiceGround: {
    sections: [
      {
        h2: 'Live multiplayer typing races',
        text:
          'Practice Ground puts you in a typing race against real people. Choose Quick Match to race whoever is waiting, or create a private room and share its 5-character code. Rooms hold 2 to 8 racers. After a 3-2-1 countdown everyone types the same passage, with a live progress bar and WPM for each player, and the first to finish wins.',
      },
      {
        h2: 'Fair races',
        text:
          'The race server checks every keystroke, pasting is blocked, and speeds are worked out with the same net WPM formula as the typing test, so a win is a real win. Pick a racing name and emoji; you do not need an account.',
      },
      {
        h2: 'Race friends, classmates or the clock',
        text:
          'Private rooms are an easy way to run a typing race with friends or a class: share the code, wait for everyone to join, and start. If nobody is around, play against bots to warm up.',
      },
    ],
    faqHeading: 'Typing races: common questions',
    faq: [
      {
        question: 'How do I race my friends?',
        answer: 'Create a private room, share the 5-character code, and start the race once everyone has joined. Up to 8 players can race in one room.',
      },
      {
        question: 'Do I need an account to play?',
        answer: 'No. Choose a name and an emoji and you are ready to race.',
      },
      {
        question: 'How long is a typing race?',
        answer: 'A race ends when every player has finished the passage or when the time limit runs out, which is 2.5 minutes by default.',
      },
      {
        question: 'Can I race without other players online?',
        answer: 'Yes. Quick Match can pair you with bots, so you can always practise racing.',
      },
    ],
  },
};
