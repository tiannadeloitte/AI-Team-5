'use client';

import { useEffect, useState } from 'react';
import { getChallenges, completeChallenge, type Challenge } from '@/lib/api';

export default function Challenges() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [reward, setReward] = useState<string | null>(null);

  useEffect(() => {
    getChallenges()
      .then(setChallenges)
      .finally(() => setLoading(false));
  }, []);

  async function handleComplete(id: string) {
    const result = await completeChallenge(id);
    setChallenges((prev) => prev.map((c) => (c.id === id ? result.challenge : c)));
    setReward(`${result.reward.badge} ${result.reward.message}`);
    setTimeout(() => setReward(null), 4000);
  }

  if (loading) return <p className="text-sm text-zinc-400">Dreaming up some challenges for you…</p>;

  return (
    <div className="space-y-3">
      {reward && (
        <div className="rounded-lg bg-yellow-50 border border-yellow-200 px-4 py-2 text-sm text-yellow-800">
          {reward}
        </div>
      )}
      {challenges.map((c) => (
        <div
          key={c.id}
          className={`flex items-center justify-between border rounded-lg p-3 ${
            c.status === 'complete' ? 'bg-green-50 border-green-200' : 'bg-white'
          }`}
        >
          <span className={`text-sm ${c.status === 'complete' ? 'line-through text-zinc-400' : 'text-zinc-800'}`}>
            {c.text}
          </span>
          {c.status === 'pending' ? (
            <button
              onClick={() => handleComplete(c.id)}
              className="text-xs font-medium rounded-full bg-blue-600 text-white px-3 py-1 whitespace-nowrap ml-3"
            >
              Mark complete
            </button>
          ) : (
            <span className="text-xs text-green-700 ml-3">✓ Done</span>
          )}
        </div>
      ))}
    </div>
  );
}
