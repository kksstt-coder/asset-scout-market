import { useId } from "react";
import { Bitcoin } from "lucide-react";

import goldBars from "@/assets/gold-bars.png.asset.json";
import silverBars from "@/assets/silver-bars.png.asset.json";
import type { IconKind } from "@/lib/market-data";
import { cn } from "@/lib/utils";

/* Flag and coin artwork: fills are the real-world colours of each emblem. */

function star(cx: number, cy: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? r : r * 0.4;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`);
  }
  return pts.join(" ");
}

const EU_STARS = Array.from({ length: 12 }, (_, i) => {
  const angle = (Math.PI / 6) * i;
  return star(32 + 17 * Math.sin(angle), 32 - 17 * Math.cos(angle), 3.4);
});

function Round({ children, label }: { children: (clip: string) => React.ReactNode; label: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 64 64" className="size-full" role="img" aria-label={label}>
      <defs>
        <clipPath id={id}>
          <circle cx="32" cy="32" r="32" />
        </clipPath>
        <radialGradient id={`${id}-shine`} cx="35%" cy="25%" r="80%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.22" />
        </radialGradient>
      </defs>
      <g clipPath={`url(#${id})`}>
        {children(id)}
        <rect width="64" height="64" fill={`url(#${id}-shine)`} />
      </g>
    </svg>
  );
}

function EuFlag() {
  return (
    <Round label="European Union">
      {() => (
        <>
          <rect width="64" height="64" fill="#1d3fc4" />
          {EU_STARS.map((points) => (
            <polygon key={points} points={points} fill="#ffd21f" />
          ))}
        </>
      )}
    </Round>
  );
}

function GbFlag() {
  return (
    <Round label="United Kingdom">
      {() => (
        <>
          <rect width="64" height="64" fill="#1b2f8f" />
          <path d="M0 0 64 64M64 0 0 64" stroke="#fff" strokeWidth="13" />
          <path d="M0 0 64 64M64 0 0 64" stroke="#d8172d" strokeWidth="5" />
          <path d="M32 0v64M0 32h64" stroke="#fff" strokeWidth="20" />
          <path d="M32 0v64M0 32h64" stroke="#d8172d" strokeWidth="11" />
        </>
      )}
    </Round>
  );
}

function UsFlag() {
  return (
    <Round label="United States">
      {() => (
        <>
          <rect width="64" height="64" fill="#fff" />
          {[0, 2, 4, 6, 8, 10, 12].map((i) => (
            <rect key={i} y={(64 / 13) * i} width="64" height={64 / 13} fill="#d3212f" />
          ))}
          <rect width="34" height={(64 / 13) * 7} fill="#27408f" />
          {[0, 1, 2, 3, 4].map((row) =>
            [0, 1, 2, 3, 4].map((col) => (
              <circle
                key={`${row}-${col}`}
                cx={6 + col * 6 + (row % 2) * 3}
                cy={5 + row * 6}
                r="1.1"
                fill="#fff"
              />
            )),
          )}
        </>
      )}
    </Round>
  );
}

function DeFlag() {
  return (
    <Round label="Germany">
      {() => (
        <>
          <rect width="64" height="22" fill="#1a1a1a" />
          <rect y="21.3" width="64" height="21.4" fill="#d81e2c" />
          <rect y="42.6" width="64" height="21.4" fill="#ffce1f" />
        </>
      )}
    </Round>
  );
}

function BtcCoin() {
  const id = useId();
  return (
    <span className="relative block size-full">
      <svg viewBox="0 0 64 64" className="size-full" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffc24a" />
            <stop offset="0.55" stopColor="#f7931a" />
            <stop offset="1" stopColor="#d9720a" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="32" fill={`url(#${id})`} />
        <circle cx="32" cy="32" r="29.5" fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="1.5" />
      </svg>
      <Bitcoin
        aria-hidden="true"
        strokeWidth={3}
        className="absolute inset-0 m-auto size-[64%] rotate-[10deg] text-foreground"
      />
      <span className="sr-only">Bitcoin</span>
    </span>
  );
}

function EthCoin() {
  return (
    <svg viewBox="0 0 64 64" className="size-full" role="img" aria-label="Ethereum">
      <polygon points="32,2 32,25 51,33" fill="#4f7fe8" />
      <polygon points="32,2 13,33 32,25" fill="#9fc0ff" />
      <polygon points="32,25 13,33 32,44" fill="#5d8df0" />
      <polygon points="32,25 32,44 51,33" fill="#2c56c8" />
      <polygon points="13,37 32,62 32,48" fill="#9fc0ff" />
      <polygon points="32,48 32,62 51,37" fill="#3c6ade" />
    </svg>
  );
}

function Bars({ src, label }: { src: string; label: string }) {
  return <img src={src} alt={label} className="size-full scale-110 object-contain" draggable={false} />;
}

export function InstrumentIcon({ kind, className }: { kind: IconKind; className?: string }) {
  const round = kind !== "gold" && kind !== "silver" && kind !== "eth";
  return (
    <span
      className={cn(
        "block shrink-0",
        round && "rounded-full shadow-[0_0_calc(var(--spacing)*14)_var(--info)]",
        className,
      )}
    >
      {kind === "eu" && <EuFlag />}
      {kind === "gb" && <GbFlag />}
      {kind === "us" && <UsFlag />}
      {kind === "de" && <DeFlag />}
      {kind === "btc" && <BtcCoin />}
      {kind === "eth" && <EthCoin />}
      {kind === "gold" && <Bars src={goldBars.url} label="Gold" />}
      {kind === "silver" && <Bars src={silverBars.url} label="Silver" />}
    </span>
  );
}
