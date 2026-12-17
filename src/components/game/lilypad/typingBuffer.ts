/**
 * Keys typed while the frog is in the air are kept and applied on landing, so a fast typist
 * who starts the next word early does not lose letters.
 */

export interface BufferResult {
  typed: string;     // what now counts as typed for the target word
  total: number;     // keystrokes checked against the target
  correct: number;
  expected: string[]; // expected character (lower case) for every key checked
  missed: string[];  // expected characters (lower case) the player got wrong
  rest: string[];    // keys left over once the word was finished, for the next word
}

/** Apply buffered keys to `target`, starting from `typed`, with the same rules as live typing. */
export function applyBufferedKeys(target: string, typed: string, keys: string[]): BufferResult {
  let cur = typed;
  let total = 0;
  let correct = 0;
  const missed: string[] = [];
  const expectedChars: string[] = [];
  let i = 0;
  for (; i < keys.length && cur.length < target.length; i++) {
    const expected = target[cur.length];
    total++;
    expectedChars.push(expected.toLowerCase());
    if (keys[i].toLowerCase() === expected.toLowerCase()) {
      cur += keys[i];
      correct++;
    } else {
      missed.push(expected.toLowerCase());
    }
  }
  return { typed: cur, total, correct, expected: expectedChars, missed, rest: keys.slice(i) };
}

/** Most keys kept during one jump; anything beyond is dropped as accidental mashing. */
export const MAX_BUFFERED_KEYS = 40;
