'use client';

import { useState } from 'react';
import { Compass, Send, User } from 'lucide-react';
import { sendChatMessage, type ChatMessage } from '@/lib/api';

// Minimal, safe markdown: only **bold** and [text](url) links — no raw HTML
// injection risk, since we build explicit React elements rather than using
// dangerouslySetInnerHTML.
function renderRich(text: string) {
  const parts: React.ReactNode[] = [];
  const regex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    if (match[1] && match[2]) {
      parts.push(
        <a
          key={key++}
          href={match[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-dotted text-teal-soft hover:text-teal font-semibold"
        >
          {match[1]} ↗
        </a>
      );
    } else if (match[3]) {
      parts.push(<strong key={key++}>{match[3]}</strong>);
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts;
}

export default function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: "Hi, I'm Compass — your Go Solo companion. Ask me anything, from safety tips to what to do today.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const SUGGESTED_PROMPTS = [
    'Is it safe to walk around here at night?',
    "What's something good to do today?",
    "I'm nervous about eating alone — any tips?",
    'Help me feel more confident exploring solo',
  ];

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: text }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const reply = await sendChatMessage(text, nextMessages);
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: "Sorry, I'm having trouble connecting right now. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleSend = () => sendMessage(input);

  return (
    <div className="flex flex-col h-[70vh] max-h-[36rem] glass-panel rounded-3xl overflow-hidden brand-glow-ring">
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex items-end gap-2 animate-fade-in-up ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.role === 'assistant' && (
              <div className="h-7 w-7 rounded-full bg-gradient-to-br from-teal to-coral flex items-center justify-center shrink-0">
                <Compass className="h-3.5 w-3.5 text-background" strokeWidth={2.5} />
              </div>
            )}
            <div
              className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-gradient-to-br from-teal to-teal-soft text-background rounded-br-md font-medium'
                  : 'bg-panel-2 border border-border-soft text-ink rounded-bl-md'
              }`}
            >
              {m.role === 'assistant' ? renderRich(m.content) : m.content}
            </div>
            {m.role === 'user' && (
              <div className="h-7 w-7 rounded-full bg-panel-2 border border-border-soft flex items-center justify-center shrink-0">
                <User className="h-3.5 w-3.5 text-ink-dim" strokeWidth={2.5} />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-ink-dim pl-9">
            <span className="flex gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-teal animate-bounce [animation-delay:-0.3s]" />
              <span className="h-1.5 w-1.5 rounded-full bg-teal animate-bounce [animation-delay:-0.15s]" />
              <span className="h-1.5 w-1.5 rounded-full bg-teal animate-bounce" />
            </span>
            Compass is typing…
          </div>
        )}
      </div>
      {messages.length === 1 && (
        <div className="flex flex-wrap gap-1.5 px-3 pt-1 pb-2 border-t border-border-soft bg-panel/60">
          {SUGGESTED_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => sendMessage(p)}
              className="text-xs px-3 py-1.5 rounded-full bg-panel-2 border border-border-soft text-ink-dim hover:text-teal hover:border-teal transition-colors cursor-pointer"
            >
              {p}
            </button>
          ))}
        </div>
      )}
      <div className="flex gap-2 p-3 border-t border-border-soft bg-panel/60">
        <input
          className="flex-1 bg-panel-2 border border-border-soft rounded-full px-4 py-2.5 text-sm text-ink placeholder:text-ink-dim outline-none focus:border-teal transition-colors"
          placeholder="Ask Compass something…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />
        <button
          onClick={handleSend}
          disabled={loading}
          aria-label="Send message"
          className="rounded-full bg-gradient-to-br from-teal to-coral text-background p-2.5 disabled:opacity-40 transition-transform hover:scale-105 active:scale-95 cursor-pointer shrink-0"
        >
          <Send className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}
