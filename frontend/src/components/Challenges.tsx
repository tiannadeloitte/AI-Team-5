'use client';

import { useEffect, useState } from 'react';
import { Target, CheckCircle2, PartyPopper, MapPin, Sparkles, RotateCcw } from 'lucide-react';
import { getChallenges, completeChallenge, getUserProfile, setUserProfile, type Challenge } from '@/lib/api';

export default function Challenges() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [reward, setReward] = useState<string | null>(null);
  const [needsProfile, setNeedsProfile] = useState(false);
  const [area, setArea] = useState('');
  const [goals, setGoals] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getUserProfile().then((profile) => {
      if (profile?.interests || profile?.location) {
        getChallenges()
          .then(setChallenges)
          .finally(() => setLoading(false));
      } else {
        setNeedsProfile(true);
        setLoading(false);
      }
    });
  }, []);

  async function handleStart() {
    if (!area.trim() && !goals.trim()) return;
    setSubmitting(true);
    try {
      await setUserProfile({ interests: goals.trim(), location: area.trim() });
      setNeedsProfile(false);
      setLoading(true);
      setChallenges(await getChallenges());
    } finally {
      setSubmitting(false);
      setLoading(false);
    }
  }

  function handleReset() {
    setArea('');
    setGoals('');
    setChallenges([]);
    setNeedsProfile(true);
  }

  async function handleComplete(id: string) {
    const result = await completeChallenge(id);
    setChallenges((prev) => prev.map((c) => (c.id === id ? result.challenge : c)));
    setReward(`${result.reward.badge} ${result.reward.message}`);
    setTimeout(() => setReward(null), 4000);
  }

  const completedCount = challenges.filter((c) => c.status === 'complete').length;

  if (needsProfile) {
    return (
      <div className="glass-panel rounded-3xl p-5 space-y-3 brand-glow-ring animate-fade-in-up">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Target className="h-4 w-4 text-teal" />
          Let&apos;s find you some comfort-zone challenges
        </div>
        <p className="text-xs text-ink-dim -mt-2">Two quick questions, then Compass will tailor them for you.</p>

        <div className="relative">
          <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-dim" />
          <input
            className="w-full bg-panel-2 border border-border-soft rounded-2xl pl-10 pr-4 py-3 text-sm text-ink placeholder:text-ink-dim outline-none focus:border-teal transition-colors"
            placeholder="Where are you? (e.g. Shoreditch, London)"
            value={area}
            onChange={(e) => setArea(e.target.value)}
          />
        </div>
        <div className="relative">
          <Sparkles className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-dim" />
          <input
            className="w-full bg-panel-2 border border-border-soft rounded-2xl pl-10 pr-4 py-3 text-sm text-ink placeholder:text-ink-dim outline-none focus:border-teal transition-colors"
            placeholder="What do you want to get out of today? (e.g. meet people, try new food)"
            value={goals}
            onChange={(e) => setGoals(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleStart()}
          />
        </div>
        <button
          onClick={handleStart}
          disabled={submitting}
          className="w-full rounded-2xl bg-gradient-to-r from-teal to-coral text-background px-4 py-3 text-sm font-bold disabled:opacity-40 transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
        >
          {submitting ? 'Thinking…' : 'Get my challenges'}
        </button>
      </div>
    );
  }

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
          <button
            onClick={handleReset}
            aria-label="New challenges"
            title="Get new challenges based on new preferences"
            className="h-8 w-8 rounded-full bg-panel-2 border border-border-soft text-ink-dim hover:text-teal hover:border-teal transition-colors flex items-center justify-center shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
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
