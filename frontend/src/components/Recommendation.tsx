'use client';

import { useState } from 'react';
import { getRecommendation, type RecommendationResult } from '@/lib/api';

export default function Recommendation() {
  const [interests, setInterests] = useState('');
  const [location, setLocation] = useState('');
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    <div className="space-y-4">
      <div className="border rounded-lg p-4 bg-white space-y-2">
        <p className="text-sm text-zinc-600 mb-2">
          Tell Compass what you&apos;re into and where you are — it&apos;ll find something real nearby.
        </p>
        <input
          className="border rounded w-full px-3 py-2 text-sm"
          placeholder="What are you into? (e.g. live jazz, street food, art)"
          value={interests}
          onChange={(e) => setInterests(e.target.value)}
        />
        <input
          className="border rounded w-full px-3 py-2 text-sm"
          placeholder="Where are you? (e.g. Shoreditch, London)"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
        />
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="rounded-full bg-blue-600 text-white px-4 py-2 text-sm font-medium disabled:opacity-50"
        >
          {loading ? 'Finding something…' : 'Get a recommendation'}
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {result && (
        <div className="border rounded-lg p-4 bg-white">
          <h3 className="text-sm font-semibold text-zinc-800 mb-1">📍 {result.place.name}</h3>
          {result.place.address && <p className="text-xs text-zinc-400 mb-2">{result.place.address}</p>}
          <p className="text-sm text-zinc-700">{result.recommendation}</p>
        </div>
      )}
    </div>
  );
}
