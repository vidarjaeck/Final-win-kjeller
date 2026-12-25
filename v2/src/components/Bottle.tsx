import type { CSSProperties } from 'react';
import { resolveBottle } from '../lib/bottle';
import type { BottleStyle, WineType } from '../types';

export interface BottleInfo {
  type: WineType;
  tint: string;
  photo?: string;
  style?: BottleStyle;
  year?: number | string;
  producer?: string;
  name?: string;
  region?: string;
}

/**
 * Generated wine bottle. When a label photo is available it is wrapped onto the
 * bottle through a clipped image plus a shading overlay; otherwise a typographic
 * demo label is drawn.
 */
export function Bottle({ wine }: { wine: BottleInfo }) {
  const s = wine.style ?? resolveBottle(wine.type);
  const path = s.path;
  const initial = (wine.producer || wine.name || '?')[0];

  return (
    <div className="art" style={{ '--tint': wine.tint } as CSSProperties}>
      <svg className="bottle" viewBox="0 0 80 224" aria-hidden="true">
        <path d={path} fill={s.glassFill} />
        <path d="M22 116h36v74H22z" fill={s.wineFill} opacity=".28" />
        <rect x="31" y="9" width="18" height="45" rx="2" fill={s.foil} />
        <rect x="30" y="13" width="20" height="6" rx="1" fill={s.foil} />
        <path d="M31 23h18M31 47h18" stroke="#e7c18e" />

        {wine.photo ? (
          <>
            <image
              href={wine.photo}
              x="16"
              y="108"
              width="48"
              height="64"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#clipLabel)"
            />
            <rect
              x="16"
              y="108"
              width="48"
              height="64"
              fill="url(#labelShade)"
              clipPath="url(#clipLabel)"
            />
          </>
        ) : (
          <>
            <rect x="15" y="107" width="50" height="66" fill="#fcf2d6" />
            <rect x="18" y="110" width="44" height="60" fill="none" stroke={s.foil} strokeWidth=".7" />
            <g fill={s.foil} fontFamily="Georgia" textAnchor="middle">
              <text x="40" y="125" fontSize="7">
                {wine.year ?? ''}
              </text>
              <text x="40" y="146" fontSize="20">
                {initial}
              </text>
              <text x="40" y="159" fontSize="5.5">
                {String(wine.region || '').toUpperCase()}
              </text>
            </g>
          </>
        )}

        <path d={path} fill="url(#shine)" />
        <path d="M20 196q20 5 40 0" stroke="#fff" opacity=".19" fill="none" />
      </svg>
    </div>
  );
}
