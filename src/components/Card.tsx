import type { ReactNode } from 'react';

interface CardProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  dense?: boolean;
}

export default function Card({ title, subtitle, actions, children, className = '', dense }: CardProps) {
  return (
    <section className={`card ${dense ? 'p-4' : 'p-5 md:p-6'} ${className}`}>
      {(title || actions) && (
        <header className="flex items-start justify-between gap-4 mb-4">
          <div>
            {title && <h3 className="text-base font-semibold text-ink-100">{title}</h3>}
            {subtitle && <p className="text-xs text-ink-300 mt-0.5">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
