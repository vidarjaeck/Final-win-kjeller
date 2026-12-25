/** Shared SVG gradients and clip paths used by every generated bottle. */
export function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <linearGradient id="shine">
          <stop stopColor="#000" stopOpacity=".7" />
          <stop offset=".14" stopColor="#fff" stopOpacity=".08" />
          <stop offset=".23" stopColor="#fff" stopOpacity=".32" />
          <stop offset=".32" stopColor="#fff" stopOpacity=".05" />
          <stop offset=".75" stopColor="#000" stopOpacity=".25" />
          <stop offset="1" stopColor="#000" stopOpacity=".85" />
        </linearGradient>
        <linearGradient id="labelShade" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".28" />
          <stop offset=".22" stopColor="#fff" stopOpacity=".18" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset=".8" stopColor="#000" stopOpacity=".08" />
          <stop offset="1" stopColor="#000" stopOpacity=".3" />
        </linearGradient>
        <clipPath id="clipLabel">
          <rect x="16" y="108" width="48" height="64" rx="1.5" />
        </clipPath>
      </defs>
    </svg>
  );
}
