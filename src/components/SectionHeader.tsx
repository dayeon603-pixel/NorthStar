import type { ReactNode } from 'react';

interface Props {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  right?: ReactNode;
}

export default function SectionHeader({ eyebrow, title, subtitle, right }: Props) {
  return (
    <header className="flex items-end justify-between gap-6 mb-6 md:mb-8">
      <div>
        {eyebrow && <div className="section-title mb-2">{eyebrow}</div>}
        <h1 className="text-2xl md:text-3xl font-semibold text-ink-100">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-ink-300 max-w-2xl">{subtitle}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </header>
  );
}
