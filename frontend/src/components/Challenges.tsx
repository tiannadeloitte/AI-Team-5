'use client';

import { useEffect, useState } from 'react';
import { Target, CheckCircle2, PartyPopper } from 'lucide-react';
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

  const completedCount = challenges.filter((c) => c.status === 'complete').length;

  if (loading) {
    return <p className="text-sm text-ink-dim text-center py-6">Dreaming up some challenges for you…</p>;
  }

  return (
    <div className="space-y-4">
      {challenges.length > 0 && (
        <div className="glass-panel rounded-2xl p-4 flex items-center gap-3 brand-glow-ring">
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-teal to-coral flex items-center justify-center shrink-0">
            <Target className="h-4 w-4 text-background" strokeWidth={2.5} />
          </div>
          <div className="flex-1">
            <p className="text-xs text-ink-dim">Comfort zone progress</p>
            <div className="h-1.5 rounded-full bg-panel-2 overflow-hidden mt-1">
              <div
                className="h-full bg-gradient-to-r from-teal to-coral rounded-full transition-all duration-500"
                style={{ width: `${(completedCount / challenges.length) * 100}%` }}
              />
            </div>
          </div>
          <span className="text-sm font-bold text-teal">
            {completedCount}/{challenges.length}
          </span>
        </div>
      )}

      {reward && (
        <div className="flex items-center gap-2 glass-panel rounded-2xl px-4 py-3 text-sm text-ink animate-pop brand-glow-ring">
          <PartyPopper className="h-4 w-4 text-coral shrink-0" />
          {reward}
        </div>
      )}

      {challenges.map((c, i) => (
        <div
          key={c.id}
          className={`flex items-center justify-between gap-3 rounded-2xl p-4 border transition-colors animate-fade-in-up ${
            c.status === 'complete' ? 'bg-teal/10 border-teal/30' : 'glass-panel'
          }`}
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <div className="flex items-center gap-3">
            {c.status === 'complete' ? (
              <CheckCircle2 className="h-5 w-5 text-teal shrink-0" />
            ) : (
              <Target className="h-5 w-5 text-ink-dim shrink-0" />
            )}
            <span className={`text-sm ${c.status === 'complete' ? 'line-through text-ink-dim' : 'text-ink'}`}>
              {c.text}
            </span>
          </div>
          {c.status === 'pending' && (
            <button
              onClick={() => handleComplete(c.id)}
              className="text-xs font-bold rounded-full bg-gradient-to-r from-teal to-coral text-background px-3.5 py-1.5 whitespace-nowrap shrink-0 transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            >
              Mark complete
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
