'use client';

import { useState } from 'react';
import { Search, Camera, Compass } from 'lucide-react';
import SimulatedBadge from './SimulatedBadge';
import { getRecommendation, type RecommendationResult } from '@/lib/api';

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

export default function CreatorDiscovery({ location }: { location: string }) {
  const [query, setQuery] = useState('');
  const [ranked, setRanked] = useState<CreatorResult[]>(RESULTS);
  const [saved, setSaved] = useState<Set<string>>(new Set());

  const [pasted, setPasted] = useState('');
  const [pasteResult, setPasteResult] = useState<RecommendationResult | null>(null);
  const [pasteLoading, setPasteLoading] = useState(false);
  const [pasteError, setPasteError] = useState<string | null>(null);

  async function handlePasteSubmit() {
    if (!pasted.trim() || !location.trim() || pasteLoading) return;
    setPasteLoading(true);
    setPasteError(null);
    try {
      // Your own real Instagram text (caption/bio you copied yourself) is fed
      // straight into the real recommendation engine as the "interests" signal —
      // no Instagram API or scraping involved, just content you hand-carried.
      setPasteResult(await getRecommendation(pasted.trim(), location.trim()));
    } catch (err) {
      setPasteError(err instanceof Error ? err.message : 'Could not get a recommendation. Try again.');
      setPasteResult(null);
    } finally {
      setPasteLoading(false);
    }
  }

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

      <div className="mt-4 pt-4 border-t border-border-soft space-y-2">
        <div className="flex items-center gap-1.5">
          <Camera className="h-3.5 w-3.5 text-coral" />
          <h4 className="text-sm font-semibold text-ink">Paste from your own Instagram</h4>
        </div>
        <p className="text-[11px] text-ink-dim">
          Copy a caption or bio you like from instagram.com and paste it here — this uses the real
          recommendation engine, not demo content.
        </p>
        <textarea
          className="w-full bg-panel-2 border border-border-soft rounded-2xl px-3 py-2 text-sm text-ink placeholder:text-ink-dim outline-none focus:border-teal transition-colors resize-none"
          placeholder="Paste a caption, bio, or post text…"
          value={pasted}
          onChange={(e) => setPasted(e.target.value)}
          rows={2}
        />
        <button
          onClick={handlePasteSubmit}
          disabled={!pasted.trim() || !location.trim() || pasteLoading}
          className="w-full rounded-2xl bg-gradient-to-r from-teal to-coral text-background px-4 py-2 text-sm font-bold disabled:opacity-40 transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
        >
          {pasteLoading ? 'Thinking…' : 'Get a real recommendation from this'}
        </button>
        {!location.trim() && pasted.trim() && (
          <p className="text-[11px] text-coral-soft">Set a location above first.</p>
        )}
        {pasteError && <p className="text-[11px] text-coral-soft">{pasteError}</p>}
        {pasteResult && (
          <div className="rounded-2xl border border-teal/30 bg-teal/10 p-3 animate-pop">
            <div className="flex items-center gap-2 mb-1">
              <Compass className="h-3.5 w-3.5 text-teal shrink-0" />
              <span className="text-xs font-bold text-ink">{pasteResult.places[0]?.name}</span>
            </div>
            <p className="text-xs text-ink leading-snug">{pasteResult.recommendation}</p>
          </div>
        )}
      </div>
    </div>
  );
}
