import type { ReactNode } from 'react';

export type Accent = 'emerald' | 'cyan' | 'crimson' | 'indigo';

interface GlassCardProps {
  children: ReactNode;
  accent?: Accent;
  glowing?: boolean;
  className?: string;
}

export default function GlassCard({ children, accent, glowing = false, className = '' }: GlassCardProps) {
  const classes = ['glass-card', accent && `accent-${accent}`, glowing && 'is-glowing', className]
    .filter(Boolean)
    .join(' ');

  return <section className={classes}>{children}</section>;
}
