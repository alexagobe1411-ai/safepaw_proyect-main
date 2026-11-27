export type Accent = 'emerald' | 'cyan' | 'crimson' | 'indigo';

// Accent appearance is defined in src/styles/components.css.
export const accentStyles: Record<Accent, { text: string; soft: string; border: string; solid: string; fill: string; glow: string; track: string }> = {
  emerald: { text: 'accent-emerald', soft: 'accent-emerald', border: 'accent-emerald', solid: 'accent-emerald', fill: 'accent-emerald', glow: 'accent-emerald', track: 'accent-emerald' },
  cyan: { text: 'accent-cyan', soft: 'accent-cyan', border: 'accent-cyan', solid: 'accent-cyan', fill: 'accent-cyan', glow: 'accent-cyan', track: 'accent-cyan' },
  crimson: { text: 'accent-crimson', soft: 'accent-crimson', border: 'accent-crimson', solid: 'accent-crimson', fill: 'accent-crimson', glow: 'accent-crimson', track: 'accent-crimson' },
  indigo: { text: 'accent-indigo', soft: 'accent-indigo', border: 'accent-indigo', solid: 'accent-indigo', fill: 'accent-indigo', glow: 'accent-indigo', track: 'accent-indigo' },
};
