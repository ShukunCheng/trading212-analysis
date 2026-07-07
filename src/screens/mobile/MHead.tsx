import type { ReactNode } from 'react';

export interface MHeadProps {
  title: string;
  sub?: string;
  right?: ReactNode;
  large?: boolean;
}

// Sticky screen header. Ported from the design's mobile-pages.jsx.
export function MHead({ title, sub, right, large = false }: MHeadProps) {
  return (
    <div
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 10,
        background: 'var(--bg)',
        padding: large ? '16px 18px 10px' : '14px 18px',
        borderBottom: large ? 'none' : '1px solid var(--border)',
      }}
    >
      <div
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
      >
        <div>
          {sub && (
            <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)' }}>{sub}</div>
          )}
          <div
            style={{
              fontSize: large ? 'var(--fs-8)' : 'var(--fs-5)',
              fontWeight: 700,
              letterSpacing: '-0.02em',
            }}
          >
            {title}
          </div>
        </div>
        {right}
      </div>
    </div>
  );
}
