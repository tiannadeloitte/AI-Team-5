'use client';

import { useEffect, useState } from 'react';
import { TrainFront } from 'lucide-react';
import { getConditions, type Conditions } from '@/lib/api';

export default function ConditionsBar() {
  const [conditions, setConditions] = useState<Conditions | null>(null);

  useEffect(() => {
    getConditions()
      .then(setConditions)
      .catch(() => setConditions(null));
  }, []);

  if (!conditions) return null;

  const disrupted = (conditions.tube ?? []).filter((l) => l.status !== 'Good Service');

  return (
    <div className="glass-panel rounded-2xl p-3.5 flex items-center gap-3 animate-fade-in-up">
      {conditions.weather && (
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-2xl leading-none">{conditions.weather.emoji}</span>
          <div className="leading-tight">
            <p className="text-sm font-bold text-ink">{conditions.weather.tempC}°C</p>
            <p className="text-[10px] text-ink-dim">{conditions.weather.label}</p>
          </div>
        </div>
      )}
      <div className="h-8 w-px bg-border-soft shrink-0" />
      <div className="flex items-center gap-1.5 min-w-0 overflow-x-auto">
        <TrainFront className="h-4 w-4 text-ink-dim shrink-0" />
        {disrupted.length === 0 ? (
          <span className="text-xs text-ink-dim whitespace-nowrap">All Tube lines — Good Service</span>
        ) : (
          disrupted.map((l) => (
            <span
              key={l.name}
              className="text-[11px] font-semibold px-2 py-1 rounded-full bg-coral/15 text-coral-soft border border-coral/30 whitespace-nowrap shrink-0"
            >
              {l.name}: {l.status}
            </span>
          ))
        )}
      </div>
    </div>
  );
}
