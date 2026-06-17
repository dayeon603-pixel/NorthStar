interface Props {
  value: string;
  limit: number;
  unit?: 'char' | 'word';
}

export default function CharCounter({ value, limit, unit = 'char' }: Props) {
  const n = unit === 'char' ? value.length : (value.trim().match(/\S+/g)?.length ?? 0);
  const over = n > limit;
  const near = n > limit * 0.9;
  const color = over ? 'text-red-300' : near ? 'text-amber-300' : 'text-ink-400';
  return (
    <span className={`text-[11px] font-mono ${color}`}>
      {n}/{limit} {unit === 'char' ? 'chars' : 'words'}
      {over && ' · over limit'}
    </span>
  );
}
