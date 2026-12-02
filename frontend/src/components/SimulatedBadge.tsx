export default function SimulatedBadge({ label = 'Simulated' }: { label?: string }) {
  return (
    <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-coral/15 text-coral-soft border border-coral/30">
      {label}
    </span>
  );
}
