/* Static stage behind the doors: swag valance on top, garden along the bottom.
   Drawn as SVG so it stays crisp at any size. Colours follow the Royal Grace palette. */

const CREAM = "#f3ead8";
const CREAM_SHADE = "#dccdb0";
const GOLD = "#b8975a";
const LEAF = "#5f7a50";
const LEAF_DARK = "#3d5636";

const bead = (cx: number, cy: number, r = 1.6, k?: string | number) => (
  <circle key={k ?? `${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#fbf6ea" stroke={GOLD} strokeWidth={0.5} />
);

export function Valance() {
  const swags = [0, 100, 200, 300];
  const curve = (x: number, t: number) => {
    const u = 1 - t;
    return [u * u * x + 2 * u * t * (x + 50) + t * t * (x + 100), u * u * 10 + 2 * u * t * 78 + t * t * 10];
  };
  return (
    <svg viewBox="0 0 400 52" preserveAspectRatio="none" className="absolute inset-x-0 top-0 z-[2] w-full" style={{ height: "clamp(76px, 18vw, 150px)" }} aria-hidden>
      <defs>
        <linearGradient id="swag" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={CREAM} />
          <stop offset="1" stopColor={CREAM_SHADE} />
        </linearGradient>
      </defs>
      {swags.map((x) => (
        <g key={x}>
          <path d={`M${x} 10 Q${x + 50} 78 ${x + 100} 10 Z`} fill="url(#swag)" />
          {[18, 26, 34].map((d) => (
            <path key={d} d={`M${x + 8} 10 Q${x + 50} ${d + 30} ${x + 92} 10`} fill="none" stroke={CREAM_SHADE} strokeWidth={0.8} />
          ))}
          {Array.from({ length: 13 }, (_, i) => {
            const [bx, by] = curve(x, 0.04 + i * 0.077);
            return bead(bx, by, 1.4, `${x}-${i}`);
          })}
        </g>
      ))}
      <rect x="0" y="0" width="400" height="11" fill={CREAM} />
      <rect x="0" y="10" width="400" height="1.2" fill={GOLD} />
      {swags.concat(400).map((x) => (
        <g key={`t${x}`}>
          <circle cx={x} cy="11" r="3" fill={GOLD} />
          <path d={`M${x - 3} 13 L${x} 30 L${x + 3} 13 Z`} fill="#d9c49a" stroke={GOLD} strokeWidth={0.4} />
        </g>
      ))}
    </svg>
  );
}

export function Tassel({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 60" className={className} aria-hidden>
      <path d="M2 4 Q12 12 22 4" fill="none" stroke={GOLD} strokeWidth={3} strokeLinecap="round" />
      <circle cx="12" cy="14" r="5" fill="#d6bd86" stroke={GOLD} />
      <path d="M7 18 L5 56 H19 L17 18 Z" fill="#e2cd9c" stroke={GOLD} strokeWidth={0.8} />
      {[8, 11, 14, 17].map((x) => (
        <line key={x} x1={x} y1="22" x2={x - 1} y2="54" stroke={GOLD} strokeWidth={0.6} />
      ))}
    </svg>
  );
}

function Rose({ x, y, r = 8, pink = false }: { x: number; y: number; r?: number; pink?: boolean }) {
  const fill = pink ? "#e6bdb3" : "#f6efe1";
  const line = pink ? "#c48f86" : "#d6c4a2";
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={fill} stroke={line} strokeWidth={0.8} />
      <path d={`M0 ${-r * 0.55} A${r * 0.55} ${r * 0.55} 0 1 1 ${-r * 0.5} ${r * 0.2} A${r * 0.32} ${r * 0.32} 0 1 1 ${r * 0.25} 0`} fill="none" stroke={line} strokeWidth={0.8} />
    </g>
  );
}

const Leaf = ({ x, y, a, s = 1 }: { x: number; y: number; a: number; s?: number }) => (
  <ellipse cx={x} cy={y} rx={7 * s} ry={2.8 * s} fill={LEAF} transform={`rotate(${a} ${x} ${y})`} />
);

function RoseBed({ cx }: { cx: number }) {
  const rows = [
    { y: 222, xs: [-40, -20, 0, 20, 40] },
    { y: 208, xs: [-30, -10, 10, 30] },
    { y: 195, xs: [-12, 12] },
  ];
  return (
    <g>
      {[-52, -36, 36, 52, -24, 24, 0].map((dx, i) => (
        <Leaf key={i} x={cx + dx} y={205 + (i % 3) * 7} a={dx < 0 ? -30 : 30} s={1.3} />
      ))}
      {rows.flatMap((row, ri) =>
        row.xs.map((dx, i) => <Rose key={`${ri}-${i}`} x={cx + dx} y={row.y} r={ri === 0 ? 9 : 8} pink={(i + ri) % 3 === 1} />),
      )}
    </g>
  );
}

const Cypress = ({ x, h = 100 }: { x: number; h?: number }) => (
  <g>
    <path d={`M${x} ${165 - h} C${x + 15} ${165 - h * 0.7} ${x + 16} ${145} ${x} 168 C${x - 16} 145 ${x - 15} ${165 - h * 0.7} ${x} ${165 - h} Z`} fill={LEAF_DARK} />
    <path d={`M${x} ${172 - h} C${x + 6} ${165 - h * 0.6} ${x + 7} 150 ${x + 2} 162`} fill="none" stroke="#5c7a4f" strokeWidth={1.2} />
  </g>
);

const Urn = ({ x }: { x: number }) => (
  <g>
    <path d={`M${x - 9} 128 Q${x} 150 ${x + 9} 128 Z M${x - 3} 141 h6 v6 h4 v3 h-14 v-3 h4 Z`} fill={CREAM} stroke={CREAM_SHADE} strokeWidth={0.8} />
    {[-6, 0, 6].map((d) => (
      <Rose key={d} x={x + d} y={124 - Math.abs(d) * 0.3} r={3.6} pink={d === 0} />
    ))}
    <Leaf x={x - 11} y={128} a={-25} s={0.8} />
    <Leaf x={x + 11} y={128} a={25} s={0.8} />
  </g>
);

export function Garden() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] flex justify-center" aria-hidden>
      <svg viewBox="0 0 400 230" className="block" style={{ width: "min(100vw, 78svh)" }}>
        {/* hedge */}
        <rect x="0" y="146" width="400" height="26" rx="10" fill="#4f6a45" />
        {Array.from({ length: 21 }, (_, i) => (
          <circle key={i} cx={i * 20} cy={148} r={9} fill="#58744c" />
        ))}
        {[62, 88, 114].map((x, i) => (
          <Cypress key={x} x={x} h={[90, 110, 84][i]} />
        ))}
        {[286, 312, 338].map((x, i) => (
          <Cypress key={x} x={x} h={[84, 110, 90][i]} />
        ))}
        {/* balustrade */}
        <rect x="0" y="160" width="400" height="5" fill={CREAM} stroke={CREAM_SHADE} strokeWidth={0.6} />
        <rect x="0" y="174" width="400" height="5" fill={CREAM} stroke={CREAM_SHADE} strokeWidth={0.6} />
        {Array.from({ length: 41 }, (_, i) => (
          <rect key={i} x={i * 10 + 3} y="165" width="4" height="9" rx="2" fill={CREAM} stroke={CREAM_SHADE} strokeWidth={0.4} />
        ))}
        {[20, 380].map((x) => (
          <g key={x}>
            <rect x={x - 8} y="150" width="16" height="30" fill={CREAM} stroke={CREAM_SHADE} strokeWidth={0.6} />
            <Urn x={x} />
          </g>
        ))}
        {/* fountain */}
        <ellipse cx="200" cy="196" rx="74" ry="15" fill={CREAM} stroke={CREAM_SHADE} />
        <ellipse cx="200" cy="194" rx="66" ry="11" fill="#9db7bb" />
        <ellipse cx="200" cy="192" rx="50" ry="6" fill="#b9cfd1" opacity={0.7} />
        <path d="M195 192 V160 H205 V192 Z" fill={CREAM} stroke={CREAM_SHADE} strokeWidth={0.6} />
        <ellipse cx="200" cy="160" rx="24" ry="6" fill={CREAM} stroke={CREAM_SHADE} />
        <ellipse cx="200" cy="159" rx="19" ry="3.5" fill="#9db7bb" />
        <path d="M197 158 V142 H203 V158 Z" fill={CREAM} />
        <ellipse cx="200" cy="142" rx="10" ry="3" fill={CREAM} stroke={CREAM_SHADE} />
        <path d="M200 140 V126 M200 128 Q190 132 186 158 M200 128 Q210 132 214 158" fill="none" stroke="#dbe9ea" strokeWidth={1.2} strokeLinecap="round" />
        <RoseBed cx={88} />
        <RoseBed cx={312} />
      </svg>
    </div>
  );
}
