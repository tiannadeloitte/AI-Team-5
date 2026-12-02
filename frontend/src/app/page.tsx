'use client';

import { useState } from 'react';
import Chat from '@/components/Chat';
import Recommendation from '@/components/Recommendation';
import Feed from '@/components/Feed';
import Challenges from '@/components/Challenges';

const TABS = [
  { key: 'chat', label: 'Companion Chat' },
  { key: 'recs', label: 'For You' },
  { key: 'feed', label: 'Nearby Feed' },
  { key: 'challenges', label: 'Challenges' },
] as const;

type TabKey = (typeof TABS)[number]['key'];

export default function Home() {
  const [tab, setTab] = useState<TabKey>('chat');

  return (
    <div className="min-h-screen bg-zinc-100">
      <header className="bg-white border-b px-6 py-4">
        <h1 className="text-xl font-bold text-zinc-900">🧭 Travel Companion</h1>
        <p className="text-sm text-zinc-500">Your confident guide to travelling solo</p>
      </header>

      <nav className="flex gap-1 px-6 pt-4">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg ${
              tab === t.key ? 'bg-white text-blue-600 border border-b-0' : 'text-zinc-500'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="max-w-2xl mx-auto px-6 pb-12 pt-4">
        {tab === 'chat' && <Chat />}
        {tab === 'recs' && <Recommendation />}
        {tab === 'feed' && <Feed />}
        {tab === 'challenges' && <Challenges />}
      </main>
    </div>
  );
}
