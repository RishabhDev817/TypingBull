import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FINGER_MAP, buildSystemInstruction, firstToAnswer, normaliseHistory, readGeminiStream } from '../server/geminiChat.ts';
import { parseChat } from '../src/utils/chatMarkup.ts';

const answer = (first: string) => ({ first, rest: (async function* () {})() });
const after = (ms: number, first: string, seen?: string[]) => (signal: AbortSignal) =>
  new Promise<ReturnType<typeof answer>>((resolve, reject) => {
    const timer = setTimeout(() => resolve(answer(first)), ms);
    signal.addEventListener('abort', () => { clearTimeout(timer); seen?.push(`${first} aborted`); reject(new Error('aborted')); });
  });
const refuses = () => Promise.reject(new Error('503'));

test('a refusing model is skipped at once', async () => {
  const start = Date.now();
  assert.equal((await firstToAnswer([refuses, after(5, 'b')], { hedgeMs: 1000, deadlineMs: 2000 })).first, 'b');
  assert.ok(Date.now() - start < 500);
});

test('a silent model gets a competitor, the first to speak wins and the other is aborted', async () => {
  const seen: string[] = [];
  assert.equal((await firstToAnswer([after(5000, 'slow', seen), after(5, 'fast')], { hedgeMs: 30, deadlineMs: 2000 })).first, 'fast');
  assert.deepEqual(seen, ['slow aborted']);
});

test('a quick first model is the only one asked', async () => {
  let asked = 0;
  await firstToAnswer([after(5, 'a'), () => { asked++; return refuses(); }], { hedgeMs: 200, deadlineMs: 2000 });
  assert.equal(asked, 0);
});

test('gives up when every model refuses, or when the deadline passes', async () => {
  await assert.rejects(firstToAnswer([refuses, refuses]), /503; 503/);
  const seen: string[] = [];
  await assert.rejects(firstToAnswer([after(5000, 'slow', seen)], { hedgeMs: 10, deadlineMs: 40 }), /no answer/);
  assert.deepEqual(seen, ['slow aborted']);
});

test('the stream reader survives bytes split anywhere, even inside a Hindi letter', async () => {
  const event = (t: string) => `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: t }] } }] })}\r\n\r\n`;
  const bytes = new TextEncoder().encode(event('नमस्ते ') + event('दोस्त') + 'data: {"usageMetadata":{}}\n');
  const body = new ReadableStream<Uint8Array>({
    start(c) {
      for (let i = 0; i < bytes.length; i += 7) c.enqueue(bytes.slice(i, i + 7));
      c.close();
    },
  });
  let out = '';
  for await (const piece of readGeminiStream(body)) out += piece;
  assert.equal(out, 'नमस्ते दोस्त');
});

test('history starts with the learner and alternates', () => {
  const m = (role: 'user' | 'model', text: string) => ({ role, parts: [{ text }] });
  assert.deepEqual(normaliseHistory([m('model', 'hi'), m('user', 'a'), m('user', 'b'), m('model', ' '), m('model', 'c'), m('user', 'd')]),
    [m('user', 'a\nb'), m('model', 'c'), m('user', 'd')]);
});

test('the prompt never claims stats the learner does not have, and clips hostile ones', () => {
  assert.match(buildSystemInstruction(undefined), /No typing sessions recorded yet/);
  const p = buildSystemInstruction({ currentWPM: 31, accuracy: 88.4, flaws: [{ label: 'x'.repeat(5000), keys: [], errorRate: 1, recommendation: 'y' }] }, 'hi');
  assert.match(p, /31 WPM/);
  assert.match(p, /88\.4%/);
  assert.match(p, /use Hindi/);
  assert.ok(p.length < 9000, String(p.length));
});

test('chat markup: bold, keys, bullets and only real TypingBull links', () => {
  assert.deepEqual(parseChat('Use **both** hands on `F`.\n\n- See [Home Row](/learn/1)\n* [x](https://evil.example) <b>hi</b>'), [
    { kind: 'line', parts: [{ kind: 'text', text: 'Use ' }, { kind: 'bold', text: 'both' }, { kind: 'text', text: ' hands on ' }, { kind: 'key', text: 'F' }, { kind: 'text', text: '.' }] },
    { kind: 'bullet', parts: [{ kind: 'text', text: 'See ' }, { kind: 'link', text: 'Home Row', href: '/learn/1' }] },
    { kind: 'bullet', parts: [{ kind: 'text', text: 'x' }, { kind: 'text', text: ' <b>hi</b>' }] },
  ]);
  assert.deepEqual(parseChat('[/learn/24](Top Row)')[0].parts, [{ kind: 'link', text: 'Top Row', href: '/learn/24' }]);
  assert.equal(parseChat('[a](javascript:alert(1))')[0].parts[0].kind, 'text');
});

test("BullBot's finger map matches the keyboard shown on the site", () => {
  const source = readFileSync(new URL('../src/components/keyboard/KeyboardDiagram.tsx', import.meta.url), 'utf8');
  const shown = new Map([...source.matchAll(/\{ key: (?:'([^'\\ ])'|"(')"), finger: (\d)/g)].map((m) => [(m[1] ?? m[2]).toUpperCase(), Number(m[3])]));
  assert.ok(shown.size >= 45, String(shown.size));
  FINGER_MAP.split('\n').slice(0, 8).forEach((line, finger) => {
    for (const key of line.split(': ')[1].split(' ')) assert.equal(shown.get(key), finger, `${key}`);
  });
});
