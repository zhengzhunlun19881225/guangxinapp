import { useId } from 'react';
import type { LucideIcon } from 'lucide-react';
import { systemSolidDetails, systemSolidGlyphs } from './systemSolidGlyphs';

export function WorkbenchVectorIcon({ name, glyph: Glyph, system }: {
  name: string;
  glyph: LucideIcon;
  system: boolean;
}) {
  const gradient = useId();
  const solid = system ? systemSolidGlyphs[name] : undefined;
  const detail = solid ? systemSolidDetails[name] : undefined;

  return (
    <svg viewBox="0 0 34 34" fill="none" aria-hidden="true">
      {solid ? (
        <>
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="0.22" y2="1">
              <stop offset="0%" stopColor="white" />
              <stop offset="42%" stopColor="white" stopOpacity="0.96" />
              <stop offset="100%" stopColor="white" stopOpacity="0.60" />
            </linearGradient>
          </defs>
          <g transform="translate(5 5)">
            <path d={solid} fill={`url(#${gradient})`} fillRule="evenodd" />
            {detail && <path d={detail} fill="white" opacity="0.30" />}
          </g>
        </>
      ) : (
        <Glyph x={7} y={7} width={20} height={20} strokeWidth={system ? 1.5 : 1.8} />
      )}
    </svg>
  );
}
