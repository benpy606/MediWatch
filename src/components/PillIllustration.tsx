import type { PillShape } from '@/lib/mockMeds';

interface PillGlyphProps {
  shape: PillShape;
  swatchHex: string;
  size?: 'sm' | 'md';
}

/** Tactile vector glyph representing pill shape & color without relying on emojis. */
export function PillGlyph({ shape, swatchHex, size = 'sm' }: PillGlyphProps) {
  const dims = size === 'sm' ? 'w-5 h-5' : 'w-10 h-10';

  if (shape === 'oval') {
    return (
      <svg
        viewBox="0 0 36 24"
        className={dims}
        aria-hidden="true"
        fill="none"
      >
        <rect
          x="2"
          y="4"
          width="32"
          height="16"
          rx="8"
          fill={swatchHex}
          stroke="rgba(128,128,128,0.45)"
          strokeWidth="1.5"
        />
        <line
          x1="18"
          y1="6"
          x2="18"
          y2="18"
          stroke="rgba(0,0,0,0.22)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (shape === 'capsule') {
    return (
      <svg
        viewBox="0 0 36 24"
        className={dims}
        aria-hidden="true"
        fill="none"
      >
        <rect
          x="2"
          y="4"
          width="32"
          height="16"
          rx="8"
          fill="#FAFAFA"
          stroke="rgba(128,128,128,0.45)"
          strokeWidth="1.5"
        />
        <path
          d="M18 4H26C30.4183 4 34 7.58172 34 12C34 16.4183 30.4183 20 26 20H18V4Z"
          fill={swatchHex}
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 28 28" className={dims} aria-hidden="true" fill="none">
      <circle
        cx="14"
        cy="14"
        r="10"
        fill={swatchHex}
        stroke="rgba(128,128,128,0.45)"
        strokeWidth="1.5"
      />
      <line
        x1="8"
        y1="14"
        x2="20"
        y2="14"
        stroke="rgba(0,0,0,0.22)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
