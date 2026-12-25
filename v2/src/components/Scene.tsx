import { useId } from 'react';

/** Vineyard illustration used on the home hero (decorative). */
export function Scene() {
  const skyId = useId();
  const skyFill = `url(#${skyId})`;
  return (
    <svg className="landscape" viewBox="0 0 720 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={skyId} x2="0" y2="1">
          <stop stopColor="var(--sky)" />
          <stop offset="1" stopColor="#ffe6bc" />
        </linearGradient>
      </defs>
      <rect width="720" height="300" fill={skyFill} />
      <circle cx="457" cy="84" r="46" fill="#fff2c7" />
      <g fill="var(--hill)">
        <path opacity=".24" d="M0 150Q130 45 251 125T508 115T720 88V300H0Z" />
        <path opacity=".42" d="M0 105Q130 180 295 136T520 141T720 98V300H0Z" />
        <path opacity=".6" d="M0 225Q240 70 484 164T720 156V300H0Z" />
        <g transform="translate(370 126)">
          <path fill="#f7deb3" d="M0 4h85v31H0zm30-24h23v31H30z" />
          <path d="M-9 5 8-6h67L94 5zm35-24 15-13 16 13zM37 35V19a5 5 0 0 1 10 0v16zm-25-9V14h6v12zm50 0V14h6v12zM39-7v-7h5v7z" />
        </g>
        {[334, 352, 476, 493, 548, 563, 573].map((x, i) => (
          <ellipse key={x} cx={x} cy={139 + i * 2} rx="5" ry={i % 2 ? 24 : 34} />
        ))}
        <path d="M0 249Q221 133 420 157T720 277V300H0Z" />
        <path fill="var(--sky)" opacity=".5" d="M310 300Q435 189 720 144V300Z" />
        {Array.from({ length: 25 }, (_, i) => (
          <path
            key={`row-${i}`}
            d={`M${360 + i * 14} 300Q${437 + i * 13} 208 ${680 + i * 4} ${151 + i * 4}`}
            stroke="var(--hill)"
            strokeWidth="6"
            fill="none"
          />
        ))}
        {Array.from({ length: 18 }, (_, i) => (
          <path
            key={`line-${i}`}
            d={`M${-280 + i * 42} 300Q${50 + i * 18} 205 ${341 + i * 4} 161`}
            stroke="var(--sky)"
            strokeOpacity=".45"
            strokeWidth="2"
            fill="none"
          />
        ))}
      </g>
    </svg>
  );
}
