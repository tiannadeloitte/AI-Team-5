'use client';

import { useEffect, useState } from 'react';
import { ShieldAlert, PartyPopper, Users, MapPin, Send } from 'lucide-react';
import dynamic from 'next/dynamic';
import { getFeed, postToFeed, type FeedPost } from '@/lib/api';
import ConditionsBar from './ConditionsBar';

// Leaflet touches `window` at import time, which breaks Next.js's server render
// of this client component — load it client-side only.
const FeedMap = dynamic(() => import('./FeedMap'), {
  ssr: false,
  loading: () => <div className="h-48 w-full rounded-2xl glass-panel animate-pulse" />,
});

const CATEGORY_META: Record<FeedPost['category'], { label: string; icon: typeof ShieldAlert; className: string }> = {
  safety: { label: 'Safety', icon: ShieldAlert, className: 'bg-coral/15 text-coral-soft border-coral/30' },
  event: { label: 'Event', icon: PartyPopper, className: 'bg-teal/15 text-teal-soft border-teal/30' },
  gathering: { label: 'Gathering', icon: Users, className: 'bg-ink/10 text-ink-dim border-border-soft' },
};

export default function Feed() {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [text, setText] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState<FeedPost['category']>('event');
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setPosts(await getFeed());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handlePost() {
    if (!text.trim() || !location.trim()) return;
    const post = await postToFeed({ text: text.trim(), location: location.trim(), category });
    setPosts((prev) => [post, ...prev]);
    setText('');
    setLocation('');
  }

  return (
    <div className="flex flex-col gap-4">
      <ConditionsBar />
      <div className="glass-panel rounded-3xl p-5 space-y-3 brand-glow-ring">
        <div className="flex gap-2">
          {(Object.keys(CATEGORY_META) as FeedPost['category'][]).map((key) => {
            const meta = CATEGORY_META[key];
            const Icon = meta.icon;
            const active = category === key;
            return (
              <button
                key={key}
                onClick={() => setCategory(key)}
                className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
                  active ? meta.className : 'border-border-soft text-ink-dim hover:text-ink'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {meta.label}
              </button>
            );
          })}
        </div>
        <div className="relative">
          <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-dim" />
          <input
            className="w-full bg-panel-2 border border-border-soft rounded-2xl pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-ink-dim outline-none focus:border-teal transition-colors"
            placeholder="Location (e.g. Camden Market)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>
        <textarea
          className="w-full bg-panel-2 border border-border-soft rounded-2xl px-4 py-2.5 text-sm text-ink placeholder:text-ink-dim outline-none focus:border-teal transition-colors resize-none"
          placeholder="What's happening around you right now?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
        />
        <button
          onClick={handlePost}
          className="flex items-center justify-center gap-2 w-full rounded-2xl bg-gradient-to-r from-teal to-coral text-background px-4 py-2.5 text-sm font-bold transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
        >
          <Send className="h-4 w-4" />
          Post to feed
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-ink-dim text-center py-6">Loading feed…</p>
      ) : (
        <div className="space-y-3">
          {posts.length > 0 && <FeedMap posts={posts} />}
          {posts.map((p, i) => {
            const meta = CATEGORY_META[p.category];
            const Icon = meta.icon;
            return (
              <div
                key={p.id}
                className="glass-panel rounded-2xl p-4 animate-fade-in-up"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border ${meta.className}`}>
                    <Icon className="h-3 w-3" />
                    {meta.label}
                  </span>
                  <span className="text-xs text-ink-dim flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {p.location}
                  </span>
                </div>
                <p className="text-sm text-ink leading-relaxed">{p.text}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
