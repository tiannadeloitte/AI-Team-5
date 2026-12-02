'use client';

import { useState } from 'react';
import { Sparkles, MapPin, Compass, AlertCircle, ExternalLink } from 'lucide-react';
import { getRecommendation, type RecommendationResult } from '@/lib/api';
import CreatorDiscovery from './CreatorDiscovery';

export default function Recommendation() {
  const [interests, setInterests] = useState('');
  const [location, setLocation] = useState('');
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function tripAdvisorUrl() {
    const query = [interests, location].filter((s) => s.trim()).join(' in ');
    return `https://www.tripadvisor.co.uk/Search?q=${encodeURIComponent(query)}`;
  }

  async function handleSubmit() {
    if (!interests.trim() || !location.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getRecommendation(interests.trim(), location.trim());
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not get a recommendation. Try again.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="glass-panel rounded-3xl p-5 space-y-3 brand-glow-ring">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Sparkles className="h-4 w-4 text-teal" />
          Tell Compass what you&apos;re into
        </div>
        <p className="text-xs text-ink-dim -mt-2">
          It&apos;ll find something real nearby — not a generic list.
        </p>

        <div className="relative">
          <Sparkles className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-dim" />
          <input
            className="w-full bg-panel-2 border border-border-soft rounded-2xl pl-10 pr-4 py-3 text-sm text-ink placeholder:text-ink-dim outline-none focus:border-teal transition-colors"
            placeholder="What are you into? (e.g. live jazz, street food, art)"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
          />
        </div>
        <div className="relative">
          <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-dim" />
          <input
            className="w-full bg-panel-2 border border-border-soft rounded-2xl pl-10 pr-4 py-3 text-sm text-ink placeholder:text-ink-dim outline-none focus:border-teal transition-colors"
            placeholder="Where are you? (e.g. Shoreditch, London)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          />
        </div>
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full rounded-2xl bg-gradient-to-r from-teal to-coral text-background px-4 py-3 text-sm font-bold disabled:opacity-40 transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
        >
          {loading ? 'Finding something…' : 'Get a recommendation'}
        </button>

        {interests.trim() && location.trim() && (
          <a
            href={tripAdvisorUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full rounded-2xl bg-panel-2 border border-border-soft text-ink px-4 py-2.5 text-sm font-semibold hover:border-teal hover:text-teal transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
            See more on Tripadvisor
          </a>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 glass-panel rounded-2xl p-4 text-sm text-coral-soft animate-fade-in-up">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {result && (
        <div className="glass-panel rounded-3xl p-5 animate-pop brand-glow-ring">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-teal to-coral flex items-center justify-center shrink-0">
              <Compass className="h-5 w-5 text-background" strokeWidth={2.5} />
            </div>
            <h3 className="text-base font-extrabold brand-gradient-text leading-tight pt-2">
              {result.places.length > 1 ? `${result.places.length} picks for you` : result.places[0]?.name}
            </h3>
          </div>
          <p className="text-sm text-ink leading-relaxed mt-3 whitespace-pre-line">{result.recommendation}</p>

          {result.places.length > 1 && (
            <div className="mt-3 pt-3 border-t border-border-soft space-y-1.5">
              {result.places.map((p) => (
                <p key={p.name} className="text-xs text-ink-dim flex items-center gap-1">
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span className="font-semibold text-ink">{p.name}</span>
                  {p.address && <span>— {p.address}</span>}
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      <CreatorDiscovery location={location} />
    </div>
  );
}
