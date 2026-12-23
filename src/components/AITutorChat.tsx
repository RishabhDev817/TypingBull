import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Lightbulb, RotateCcw } from 'lucide-react';
import { Mascot } from './Mascot';
import { soundEngine } from '../utils/audio';
import { useI18n } from '../context/I18nContext';
import { CHAT_I18N } from '../i18n/tutorTranslations';
import { parseChat } from '../utils/chatMarkup';
import type { TutorReport } from '../engine/tutorDiagnostics';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  /** Set on a failed reply: it is shown with a retry button and never sent back to the model. */
  failed?: boolean;
}

/** Give up when nothing has arrived for this long. */
const QUIET_MS = 20_000;

const Reply: React.FC<{ text: string; onLink: (href: string) => void }> = ({ text, onLink }) => (
  <div className="space-y-1.5">
    {parseChat(text).map((block, i) => (
      <p key={i} className={block.kind === 'bullet' ? "relative pl-4 before:absolute before:left-1 before:content-['•'] before:text-primary" : ''}>
        {block.parts.map((part, k) => {
          if (part.kind === 'bold') return <strong key={k} className="font-bold text-ink">{part.text}</strong>;
          if (part.kind === 'key') return <kbd key={k} className="px-1.5 py-px rounded-md border border-hairline-strong bg-slate-900/5 dark:bg-white/10 font-mono text-[0.85em]">{part.text}</kbd>;
          if (part.kind === 'link') {
            return (
              <button key={k} type="button" onClick={() => onLink(part.href)} className="font-semibold text-primary underline underline-offset-2 hover:text-primary-dark cursor-pointer">
                {part.text}
              </button>
            );
          }
          return part.text;
        })}
      </p>
    ))}
  </div>
);

interface AITutorChatProps {
  report: TutorReport | null;
  /** Open a TypingBull page BullBot linked to. */
  onNavigate: (path: string) => void;
}

export const AITutorChat: React.FC<AITutorChatProps> = ({
  report,
  onNavigate,
}) => {
  const { currentLang } = useI18n();
  const chatUi = CHAT_I18N[currentLang] || CHAT_I18N.en;

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome_msg',
      role: 'model',
      content: chatUi.welcome,
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Update welcome message if language switches before user sends messages
  useEffect(() => {
    setMessages(prev => {
      if (prev.length === 1 && prev[0].id === 'welcome_msg') {
        return [{
          ...prev[0],
          content: chatUi.welcome,
        }];
      }
      return prev;
    });
  }, [currentLang, chatUi.welcome]);

  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestRef = useRef<AbortController | null>(null);
  useEffect(() => () => {
    requestRef.current?.abort();
    requestRef.current = null;
  }, []);

  // Follow the newest words, moving only the chat log and never the page behind it
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, isTyping]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  /** What the learner's own sessions show; nothing at all until there is a session. */
  const buildStats = () => {
    if (!report?.sessions) return undefined;
    return {
      currentWPM: report.averageWpm,
      targetWPM: report.targetWpm,
      accuracy: report.accuracy,
      sessions: report.sessions,
      errorMap: report.keyHeatmap,
      flaws: report.flaws.map((f) => ({ label: f.label, keys: f.keys, errorRate: f.errorRate, recommendation: f.recommendation, lessonId: f.replayLessonStart })),
      stamina: { dropOffPercent: report.stamina.dropOffPercent, verdict: report.stamina.verdict },
    };
  };

  /** `history` ends with the learner's message. */
  const ask = async (history: ChatMessage[]) => {
    const replyId = `ai_${Date.now()}`;
    const show = (message: Omit<ChatMessage, 'id' | 'role'>) => setMessages([...history, { id: replyId, role: 'model', ...message }]);
    setMessages(history);
    setIsTyping(true);

    const request = new AbortController();
    requestRef.current = request;
    let quiet = setTimeout(() => request.abort(), QUIET_MS);
    let reply = '';
    let status = 0;
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'text/plain' },
        body: JSON.stringify({
          chatHistory: history.filter((m) => m.id !== 'welcome_msg' && !m.failed).slice(-12).map((m) => ({ role: m.role, parts: [{ text: m.content }] })),
          userData: buildStats(),
          lang: currentLang,
        }),
        signal: request.signal,
      });
      status = response.status;
      if (!response.ok || !response.body) throw new Error(`HTTP ${status}`);
      if (response.headers.get('Content-Type')?.includes('json')) {
        reply = (await response.json()).reply ?? '';
      } else {
        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          clearTimeout(quiet);
          quiet = setTimeout(() => request.abort(), QUIET_MS);
          reply += value;
          show({ content: reply });
        }
      }
      if (!reply.trim()) throw new Error('empty reply');
      show({ content: reply });
      soundEngine.playPop();
    } catch (err) {
      if (requestRef.current !== request) return; // the chat was closed
      console.warn('[BullBot]', err);
      // Keep whatever arrived; only a reply that never started counts as failed
      show(reply.trim() ? { content: reply } : { content: status === 429 ? chatUi.busy : chatUi.fallbackError, failed: true });
    } finally {
      clearTimeout(quiet);
      if (requestRef.current === request) {
        setIsTyping(false);
        setTimeout(() => inputRef.current?.focus(), 0);
      }
    }
  };

  const handleSendMessage = (customText?: string) => {
    const content = (customText ?? inputValue).trim().slice(0, 1000);
    if (!content || isTyping) return;
    soundEngine.playPop();
    setInputValue('');
    void ask([...messages, { id: `user_${Date.now()}`, role: 'user', content }]);
  };

  const handleRetry = () => {
    if (!isTyping) void ask(messages.filter((m) => !m.failed));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const waiting = isTyping && messages[messages.length - 1]?.role === 'user';

  return (
    <div className="flex flex-col h-[min(480px,62dvh)]">
      <div ref={logRef} role="log" aria-live="polite" aria-busy={isTyping} className="flex-1 overflow-y-auto tutor-scrollbar pr-1 space-y-3.5 pb-3">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex items-start gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && <div className="shrink-0 mt-0.5"><Mascot mood={msg.failed ? 'sad' : 'idle'} size="xs" /></div>}
              <div
                className={`max-w-[85%] sm:max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed break-words ${
                  isUser
                    ? 'bg-primary text-white rounded-tr-md whitespace-pre-wrap'
                    : 'bg-slate-100 dark:bg-slate-800 text-body rounded-tl-md'
                }`}
              >
                {isUser ? msg.content : <Reply text={msg.content} onLink={(href) => { soundEngine.playPop(); onNavigate(href); }} />}
                {msg.failed && (
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="mt-2.5 min-h-10 px-3.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" strokeWidth={1.75} /> {chatUi.retry}
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}

        <AnimatePresence>
          {waiting && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2.5">
              <Mascot mood="thinking" size="xs" />
              <span className="flex items-center gap-1.5 text-sm text-mute">
                {chatUi.thinking}
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    animate={{ opacity: [0.25, 1, 0.25] }}
                    transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.2 }}
                    className="w-1.5 h-1.5 rounded-full bg-primary"
                  />
                ))}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ─── Quick Suggestion Chips ───────────────────────────── */}
      <div className="pt-2 pb-2.5 overflow-x-auto no-scrollbar flex items-center gap-2 border-t border-slate-200/70 dark:border-slate-800/80">
        <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 shrink-0 flex items-center gap-1">
          <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
          {chatUi.suggestions}
        </span>
        {chatUi.quickPrompts.map((prompt) => (
          <button
            key={prompt}
            onClick={() => handleSendMessage(prompt)}
            disabled={isTyping}
            className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/70 hover:bg-white dark:bg-slate-800/70 dark:hover:bg-slate-700 border border-slate-200/90 dark:border-slate-700/70 text-slate-600 dark:text-slate-300 hover:text-ink transition-colors cursor-pointer disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* ─── Input Area Docked At Bottom ─────────────────────── */}
      <div className="pt-1">
        <div className="p-2 pl-3.5 rounded-2xl bg-white/90 dark:bg-slate-800/90 border-2 border-slate-200/90 dark:border-slate-700/80 shadow-sm flex items-center gap-2 focus-within:border-primary transition-colors">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={1000}
            aria-label={chatUi.placeholder}
            placeholder={chatUi.placeholder}
            className="flex-1 bg-transparent text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
          />

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleSendMessage()}
            disabled={!inputValue.trim() || isTyping}
            className="w-9 h-9 rounded-xl bg-primary hover:bg-primary-dark disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center shadow-sm cursor-pointer transition-all shrink-0"
            title="Send Message"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default AITutorChat;
