'use client';

import { useState } from 'react';
import { Footprints, MessageCircle, Sparkles, Rss, Trophy } from 'lucide-react';
import Chat from '@/components/Chat';
import Recommendation from '@/components/Recommendation';
import Feed from '@/components/Feed';
import Challenges from '@/components/Challenges';

const TABS = [
  { key: 'chat', label: 'Companion Chat', icon: MessageCircle },
  { key: 'recs', label: 'For You', icon: Sparkles },
  { key: 'feed', label: 'Nearby Feed', icon: Rss },
  { key: 'challenges', label: 'Challenges', icon: Trophy },
] as const;

type TabKey = (typeof TABS)[number]['key'];

export default function Home() {
  const [tab, setTab] = useState<TabKey>('chat');

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-10 glass-panel-bottom">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-teal to-coral flex items-center justify-center shadow-lg shadow-teal/20 shrink-0 animate-pop">
            <Footprints className="h-5 w-5 text-background" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight brand-gradient-text leading-tight">
              Go Solo
            </h1>
            <p className="text-xs text-ink-dim">Your confident guide to going solo</p>
          </div>
        </div>

        <nav className="max-w-3xl mx-auto px-4 flex gap-1 overflow-x-auto">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`relative flex items-center gap-2 px-4 py-3 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active ? 'text-teal' : 'text-ink-dim hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={2.25} />
                {t.label}
                {active && (
                  <span className="absolute left-3 right-3 -bottom-px h-0.5 rounded-full bg-gradient-to-r from-teal to-coral" />
                )}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 pb-16 pt-6">
        <div key={tab} className="animate-fade-in-up">
          {tab === 'chat' && <Chat />}
          {tab === 'recs' && <Recommendation />}
          {tab === 'feed' && <Feed />}
          {tab === 'challenges' && <Challenges />}
        </div>
      </main>
    </div>
  );
}
