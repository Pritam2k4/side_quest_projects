'use client';

import type { Step } from '@/app/page';

const STEPS: { id: Step; label: string; icon: string }[] = [
  { id: 'resume', label: 'Resume', icon: '📄' },
  { id: 'search', label: 'Configure', icon: '⚙️' },
  { id: 'results', label: 'Matches', icon: '🎯' },
];

const ORDER: Step[] = ['resume', 'search', 'results'];

export function Stepper({ step }: { step: Step }) {
  const currentIdx = ORDER.indexOf(step);

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      gap: 0, margin: '28px auto 0', maxWidth: 400,
      animation: 'fadeUp 0.6s 0.1s ease both', opacity: 0,
    }}>
      {STEPS.map((s, i) => {
        const done = i < currentIdx;
        const active = i === currentIdx;
        return (
          <div key={s.id} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                border: `2px solid ${active ? '#4f8ef7' : done ? '#22d17c' : 'var(--border2)'}`,
                background: active ? '#4f8ef715' : done ? '#22d17c15' : 'var(--surface)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, fontWeight: 700,
                color: active ? '#4f8ef7' : done ? '#22d17c' : 'var(--text3)',
                transition: 'all 0.3s ease',
                boxShadow: active ? '0 0 16px #4f8ef740' : 'none',
              }}>
                {done ? '✓' : s.icon}
              </div>
              <span style={{
                fontSize: 11, fontWeight: 600,
                color: active ? '#4f8ef7' : done ? '#22d17c' : 'var(--text3)',
                fontFamily: 'var(--font-display)',
                letterSpacing: 0.5,
                transition: 'color 0.3s',
              }}>
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{
                width: 64, height: 2, margin: '0 4px',
                marginBottom: 22,
                background: i < currentIdx
                  ? 'linear-gradient(90deg, #22d17c, #4f8ef7)'
                  : 'var(--border)',
                transition: 'background 0.3s',
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}
