import { formatDistanceToNowStrict, format, parseISO, differenceInDays, isValid } from 'date-fns';

export function fmtDate(iso: string, pattern = 'MMM d, yyyy'): string {
  if (!iso) return '—';
  try {
    const d = parseISO(iso);
    if (!isValid(d)) return iso;
    return format(d, pattern);
  } catch {
    return iso;
  }
}

export function fmtRelative(iso: string): string {
  if (!iso) return '—';
  try {
    const d = parseISO(iso);
    if (!isValid(d)) return iso;
    const days = differenceInDays(d, new Date());
    if (days < 0) return `${Math.abs(days)}d ago`;
    if (days === 0) return 'today';
    if (days === 1) return 'tomorrow';
    if (days <= 30) return `in ${days}d`;
    return `in ${formatDistanceToNowStrict(d)}`;
  } catch {
    return iso;
  }
}

export function fmtPct(n: number, digits = 0): string {
  return `${(n * 100).toFixed(digits)}%`;
}

export function fmtScore(score: number): string {
  return score.toFixed(1);
}

export function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
