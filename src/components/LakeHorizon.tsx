/**
 * The Udaipur skyline: Aravalli hills, a palace of chhatris and domes, and
 * Lake Pichola with a reflection. Pure SVG — no image bytes, scales to any
 * width, and recolours with the time of day through the --sky-* variables.
 *
 * Chhatri = the domed pavilion on pillars that tops every Mewar roofline.
 * It is the one silhouette that reads as "Udaipur" and not "generic city".
 */

/** A domed pavilion on four pillars, the signature Mewar roof ornament. */
function Chhatri({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* finial */}
      <path d="M0 -26v-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cy="-28" r="2.2" fill="currentColor" />
      {/* dome */}
      <path d="M-11 0a11 13 0 0 1 22 0z" fill="currentColor" />
      {/* eaves */}
      <rect x="-14" y="0" width="28" height="2.6" rx="1.3" fill="currentColor" />
      {/* pillars */}
      <rect x="-11.5" y="2.6" width="2.4" height="11" fill="currentColor" />
      <rect x="-3" y="2.6" width="2.4" height="11" fill="currentColor" />
      <rect x="5.5" y="2.6" width="2.4" height="11" fill="currentColor" />
      {/* plinth */}
      <rect x="-14" y="13.6" width="28" height="2.4" rx="1" fill="currentColor" />
    </g>
  )
}

/** A bulbous dome with a finial, for the main palace mass. */
function Dome({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="currentColor">
      <path d={`M${-r} 0a${r} ${r * 1.15} 0 0 1 ${r * 2} 0z`} />
      <rect x={-r - 2} y="0" width={r * 2 + 4} height="2.6" rx="1.3" />
      <path
        d={`M0 ${-r * 1.15}v-5`}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cy={-r * 1.15 - 6} r="1.9" />
    </g>
  )
}

export default function LakeHorizon({
  className = '',
  withSky = true,
}: {
  className?: string
  /**
   * Paint the sky gradient inside the SVG. Turn it off when the parent is
   * already painting a full-height sky and this is only the horizon band —
   * otherwise the gradient restarts at the band's top edge and seams.
   */
  withSky?: boolean
}) {
  return (
    <svg
      viewBox="0 0 400 200"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="lh-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--sky-1)" />
          <stop offset="58%" stopColor="var(--sky-2)" />
          <stop offset="100%" stopColor="var(--sky-3)" />
        </linearGradient>
        <linearGradient id="lh-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--sky-water)" stopOpacity="0.95" />
          <stop offset="100%" stopColor="var(--sky-water)" stopOpacity="0.55" />
        </linearGradient>
        {/* The reflection fades out as it travels down the water. */}
        <linearGradient id="lh-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.30" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="lh-reflect">
          <rect x="0" y="152" width="400" height="48" fill="url(#lh-fade)" />
        </mask>
      </defs>

      {withSky && <rect width="400" height="200" fill="url(#lh-sky)" />}

      {/* sun or moon */}
      <circle cx="312" cy="66" r="21" fill="var(--sky-disc)" opacity="0.92" />
      <circle cx="312" cy="66" r="33" fill="var(--sky-disc)" opacity="0.16" />

      {/* Aravalli hills, two layers for depth */}
      <path
        d="M0 134c38-26 62-10 92-22s52-28 84-16 46 30 82 22 58-20 80-10v56H0z"
        fill="#000"
        opacity="0.14"
      />
      <path d="M0 136c44-24 70-6 104-18s56-26 88-14 44 28 78 20 54-16 78-6v44H0z" fill="#000" opacity="0.2" />

      {/* Palace complex — the silhouette layer */}
      <g color="#000" opacity="0.78">
        {/* main block */}
        <rect x="96" y="112" width="150" height="42" />
        {/* stepped wings */}
        <rect x="66" y="126" width="34" height="28" />
        <rect x="242" y="121" width="40" height="33" />
        <rect x="278" y="132" width="28" height="22" />
        {/* jharokha balconies poking out of the main block */}
        <rect x="112" y="128" width="16" height="9" rx="2" />
        <rect x="160" y="128" width="16" height="9" rx="2" />
        <rect x="208" y="128" width="16" height="9" rx="2" />
        {/* domes along the roofline */}
        <Dome x={132} y={112} r={13} />
        <Dome x={196} y={112} r={16} />
        <Dome x={256} y={121} r={10} />
        {/* chhatris */}
        <Chhatri x={100} y={112} s={0.85} />
        <Chhatri x={166} y={112} s={0.7} />
        <Chhatri x={232} y={112} s={0.8} />
        <Chhatri x={74} y={126} s={0.55} />
        <Chhatri x={290} y={132} s={0.5} />
      </g>

      {/* water */}
      <rect x="0" y="152" width="400" height="48" fill="url(#lh-water)" />

      {/* reflection: the palace again, flipped and fading */}
      <g mask="url(#lh-reflect)">
        <g transform="translate(0 304) scale(1 -1)" color="#000" opacity="0.5">
          <rect x="96" y="112" width="150" height="42" />
          <rect x="66" y="126" width="34" height="28" />
          <rect x="242" y="121" width="40" height="33" />
          <Dome x={132} y={112} r={13} />
          <Dome x={196} y={112} r={16} />
        </g>
      </g>

      {/* ripples */}
      <g stroke="#fff" strokeOpacity="0.22" strokeWidth="1.2" strokeLinecap="round">
        <path d="M36 168h30M212 164h38M300 176h34M120 182h44" />
      </g>

      {/* a boat, because the lake is never empty at golden hour */}
      <g color="#000" opacity="0.7">
        <path d="M268 170h26l-4 6h-18z" fill="currentColor" />
        <path d="M281 170v-9" stroke="currentColor" strokeWidth="1.3" />
        <path d="M281 161l8 7h-8z" fill="currentColor" />
      </g>
    </svg>
  )
}
