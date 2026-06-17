interface Props {
  value: number; // 0–100
  label?: string;
  rightLabel?: string;
}

export default function ScoreBar({ value, label, rightLabel }: Props) {
  const pct = Math.max(0, Math.min(100, value));
  const color =
    pct >= 75 ? 'bg-emerald-500'
    : pct >= 55 ? 'bg-north-500'
    : 'bg-red-500/80';
  return (
    <div className="space-y-1">
      {(label || rightLabel) && (
        <div className="flex items-center justify-between text-[11px] text-ink-300">
          {label && <span>{label}</span>}
          {rightLabel && <span className="font-mono">{rightLabel}</span>}
        </div>
      )}
      <div className="h-1.5 rounded-full bg-ink-800 overflow-hidden">
        <div className={`h-full ${color} transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
