/** The small part of Markdown BullBot may use, parsed to data so the chat never injects HTML. */
export type Inline =
  | { kind: 'text' | 'bold' | 'key'; text: string }
  | { kind: 'link'; text: string; href: string };
export type Block = { kind: 'line' | 'bullet'; parts: Inline[] };

/** Only real TypingBull pages become links; anything else stays plain text. */
const SITE_PATH = /^\/(?:learn(?:\/\d{1,4})?|practice|play|typing-test|classroom|guidelines|average-typing-speed)\/?$/;
const TOKEN = /\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)/g;

function inline(text: string): Inline[] {
  const parts: Inline[] = [];
  let at = 0;
  const plain = (s: string) => s && parts.push({ kind: 'text', text: s });
  for (const m of text.matchAll(TOKEN)) {
    plain(text.slice(at, m.index));
    if (m[1]) parts.push({ kind: 'bold', text: m[1] });
    else if (m[2]) parts.push({ kind: 'key', text: m[2] });
    else {
      // The model sometimes swaps the two halves
      const [label, target] = SITE_PATH.test(m[3]) && !SITE_PATH.test(m[4]) ? [m[4], m[3]] : [m[3], m[4]];
      const href = target.replace(/^https:\/\/(?:www\.)?typingbull\.com/, '');
      if (SITE_PATH.test(href)) parts.push({ kind: 'link', text: label, href });
      else plain(label);
    }
    at = m.index + m[0].length;
  }
  plain(text.slice(at));
  return parts;
}

export function parseChat(source: string): Block[] {
  return source.split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
    const bullet = /^(?:[-*•]|\d+\.)\s+(.*)$/.exec(line);
    return { kind: bullet ? 'bullet' : 'line', parts: inline(bullet ? bullet[1] : line.replace(/^#+\s+/, '')) };
  });
}
