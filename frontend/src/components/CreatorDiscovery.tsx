'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import SimulatedBadge from './SimulatedBadge';

interface CreatorResult {
  id: string;
  destination: string;
  category: string;
  creator: string;
  flag: string;
  platform: string;
  caption: string;
  keywords: string[];
}

// Lightweight stand-in for a real creator-content search engine. The real version
// needs authorised Instagram/TikTok integrations, creator-provided content, and a
// searchable recommendation database — linking an account alone doesn't grant
// access to that data, so this uses fixed sample results rather than claiming a
// live search. Clearly labeled below.
const RESULTS: CreatorResult[] = [
  {
    id: 'bali',
    destination: 'Bali',
    category: 'Hotel',
    creator: 'Lena Hoffmann',
    flag: '🇩🇪',
    platform: 'Instagram Reel',
    caption: 'Woke up to this floating breakfast at a river-view villa in Ubud — booking link in my bio 🌴',
    keywords: ['bali', 'floating breakfast', 'hotel', 'ubud'],
  },
  {
    id: 'thailand',
    destination: 'Thailand',
    category: 'Beach club',
    creator: 'Giulia Conti',
    flag: '🇮🇹',
    platform: 'TikTok',
    caption: '3 days in Koh Samui — this beach club at sunset is unreal 🇹🇭',
    keywords: ['italian', 'thailand', 'influencer', 'beach'],
  },
  {
    id: 'tokyo',
    destination: 'Tokyo',
    category: 'Restaurant',
    creator: 'Tiago Mendes',
    flag: '🇵🇹',
    platform: 'Instagram Highlight',
    caption: 'Best ramen in Shinjuku, hands down — tiny spot tucked behind the station 🍜',
    keywords: ['portuguese', 'tokyo', 'restaurant', 'ramen'],
  },
];

const EXAMPLE_QUERIES = [
  'A creator who recommended a hotel with a floating breakfast in Bali',
  'Italian influencers who visited Thailand recently',
  'Restaurants recommended by Portuguese influencers in Tokyo',
];

export default function CreatorDiscovery() {
  const [query, setQuery] = useState('');
  const [ranked, setRanked] = useState<CreatorResult[]>(RESULTS);
  const [saved, setSaved] = useState<Set<string>>(new Set());

  function runSearch(q: string) {
    setQuery(q);
    const lower = q.toLowerCase();
    const matched = RESULTS.filter((r) => r.keywords.some((k) => lower.includes(k)));
    const rest = RESULTS.filter((r) => !matched.includes(r));
    setRanked(matched.length ? [...matched, ...rest] : RESULTS);
  }

  function toggleSave(id: string) {
    setSaved((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="glass-panel rounded-3xl p-5 brand-glow-ring">
      <div className="flex items-center gap-2 mb-1">
        <h3 className="text-sm font-semibold text-ink">Find it from creators</h3>
        <SimulatedBadge label="Demo content" />
      </div>
      <p className="text-xs text-ink-dim mb-3">
        Ask in your own words — not live Instagram/TikTok data for this demo.
      </p>

      <div className="flex gap-2 mb-2">
        <input
          className="flex-1 bg-panel-2 border border-border-soft rounded-full px-4 py-2 text-sm text-ink placeholder:text-ink-dim outline-none focus:border-teal transition-colors"
          placeholder="e.g. hotel with a floating breakfast in Bali…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && runSearch(query)}
        />
        <button
          onClick={() => runSearch(query)}
          aria-label="Search"
          className="rounded-full bg-gradient-to-br from-teal to-coral text-background w-9 h-9 shrink-0 flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer"
        >
          <Search className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3">
        {EXAMPLE_QUERIES.map((q) => (
          <button
            key={q}
            onClick={() => runSearch(q)}
            className="text-[11px] px-2.5 py-1 rounded-full bg-panel-2 border border-border-soft text-ink-dim hover:text-teal hover:border-teal transition-colors cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {ranked.map((r) => (
          <div key={r.id} className="rounded-2xl border border-border-soft bg-panel-2 p-3 animate-fade-in-up">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-xs font-medium text-ink">
                {r.flag} {r.creator}
              </span>
              <span className="text-[10px] text-ink-dim">· {r.platform}</span>
            </div>
            <p className="text-sm text-ink leading-snug mb-2">{r.caption}</p>
            <div className="flex items-center justify-between">
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-teal/15 text-teal-soft border border-teal/30 font-medium">
                {r.destination} · {r.category}
              </span>
              <button
                onClick={() => toggleSave(r.id)}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                  saved.has(r.id)
                    ? 'bg-gradient-to-r from-teal to-coral text-background'
                    : 'bg-panel border border-border-soft text-ink-dim'
                }`}
              >
                {saved.has(r.id) ? '✓ Saved' : '+ Save to itinerary'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {saved.size > 0 && (
        <p className="text-[11px] text-ink-dim mt-2.5">
          {saved.size} {saved.size === 1 ? 'pick' : 'picks'} saved — find them anytime from this search.
        </p>
      )}
    </div>
  );
}
