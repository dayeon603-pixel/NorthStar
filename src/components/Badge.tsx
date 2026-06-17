import type { ReactNode } from 'react';
import type { PrestigeTier } from '../types';
import { TIER_COLORS } from '../data/taxonomy';

export function Badge({
  children, tone = 'neutral',
}: { children: ReactNode; tone?: 'neutral' | 'success' | 'warn' | 'danger' | 'accent' }) {
  const toneClass = {
    neutral: 'border-ink-600 bg-ink-800/60 text-ink-200',
    success: 'border-emerald-700/50 bg-emerald-900/20 text-emerald-200',
    warn:    'border-amber-700/50 bg-amber-900/20 text-amber-200',
    danger:  'border-red-800/50 bg-red-900/20 text-red-200',
    accent:  'border-north-600/50 bg-north-500/10 text-north-200',
  }[tone];
  return <span className={`chip ${toneClass}`}>{children}</span>;
}

export function TierChip({ tier }: { tier: PrestigeTier }) {
  return <span className={`chip ${TIER_COLORS[tier]}`}>Tier {tier}</span>;
}

export function ScoreChip({ score }: { score: number }) {
  const tone = score >= 75 ? 'success' : score >= 55 ? 'warn' : 'danger';
  const classMap = {
    success: 'border-emerald-700/50 bg-emerald-900/20 text-emerald-200',
    warn:    'border-amber-700/50 bg-amber-900/20 text-amber-200',
    danger:  'border-red-800/50 bg-red-900/20 text-red-200',
  } as const;
  return <span className={`chip ${classMap[tone]} font-mono`}>{score.toFixed(1)}</span>;
}
