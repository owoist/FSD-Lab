"use client";

import { Car, Plane, Smartphone, TreeDeciduous, Zap, MapPin, Utensils, Flame } from "lucide-react";
import { useEffect, useState } from "react";

// ---------------------------------------------------------------------------
// Category identity: fixed colour slot + label + icon. Colour follows the
// category, never its rank, so the same category is the same colour everywhere.
// ---------------------------------------------------------------------------
export const CATEGORIES: Record<string, { label: string; color: string; icon: typeof Zap }> = {
  electricity: { label: "Electricity", color: "var(--viz-1)", icon: Zap },
  transport: { label: "Transport", color: "var(--viz-2)", icon: MapPin },
  food: { label: "Food", color: "var(--viz-3)", icon: Utensils },
  household: { label: "Household", color: "var(--viz-4)", icon: Flame },
};
const ORDER = Object.keys(CATEGORIES);
const fmt = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });
const fmt0 = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** Animates a number from 0 to `value` (skipped when reduced motion is requested). */
export function useCountUp(value: number, ms = 900) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(value);
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / ms);
      setN(value * (1 - (1 - p) ** 3));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return n;
}

// ---------------------------------------------------------------------------
// Donut: share of the month by category. Hover or focus a slice/legend row to
// read it in the centre; the legend always carries names and values, so
// identity never depends on colour alone.
// ---------------------------------------------------------------------------
export function CategoryDonut({ breakdown }: { breakdown: Record<string, number> }) {
  const [active, setActive] = useState<string | null>(null);
  const rows = ORDER.filter((k) => breakdown[k] != null).map((k) => ({
    key: k,
    value: breakdown[k],
  }));
  const total = rows.reduce((s, r) => s + r.value, 0) || 1;
  const R = 70;
  const C = 2 * Math.PI * R;
  const GAP = rows.filter((r) => r.value > 0).length > 1 ? 2 : 0;
  let offset = 0;
  const shown = active ? rows.find((r) => r.key === active) : null;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative size-40 shrink-0">
        <svg
          viewBox="0 0 180 180"
          className="size-full -rotate-90"
          role="img"
          aria-label="Footprint by category"
        >
          <circle cx="90" cy="90" r={R} fill="none" stroke="var(--muted)" strokeWidth="22" />
          {rows.map((r) => {
            const len = (r.value / total) * C;
            const seg = (
              <circle
                key={r.key}
                cx="90"
                cy="90"
                r={R}
                fill="none"
                stroke={CATEGORIES[r.key].color}
                strokeWidth={active === r.key ? 26 : 22}
                strokeDasharray={`${Math.max(0, len - GAP)} ${C}`}
                strokeDashoffset={-offset}
                opacity={active && active !== r.key ? 0.35 : 1}
                className="cursor-pointer transition-all duration-200"
                onMouseEnter={() => setActive(r.key)}
                onMouseLeave={() => setActive(null)}
              >
                <title>{`${CATEGORIES[r.key].label}: ${fmt.format(r.value)} kg (${fmt0.format((r.value / total) * 100)}%)`}</title>
              </circle>
            );
            offset += len;
            return seg;
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xs text-muted-foreground">
            {shown ? CATEGORIES[shown.key].label : "Total"}
          </span>
          <span className="text-2xl font-semibold tabular-nums">
            {fmt0.format(shown ? shown.value : total)}
          </span>
          <span className="text-[11px] text-muted-foreground">
            {shown ? `${fmt0.format((shown.value / total) * 100)}% · kg` : "kg CO₂e"}
          </span>
        </div>
      </div>

      <ul className="grid w-full grid-cols-2 gap-1">
        {rows
          .toSorted((a, b) => b.value - a.value)
          .map((r) => {
            const Icon = CATEGORIES[r.key].icon;
            return (
              <li key={r.key}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(r.key)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(r.key)}
                  onBlur={() => setActive(null)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm transition ${
                    active === r.key ? "bg-muted" : ""
                  }`}
                >
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ background: CATEGORIES[r.key].color }}
                  />
                  <Icon className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1 leading-4">
                    <span className="block truncate">{CATEGORIES[r.key].label}</span>
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {fmt.format(r.value)} kg · {fmt0.format((r.value / total) * 100)}%
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------------------
// "That's like…": everyday equivalents of a monthly footprint.
// ---------------------------------------------------------------------------
export const EQUIVALENTS = [
  {
    icon: Car,
    per: 0.17,
    unit: "km",
    label: "driven in a petrol car",
    basis: "0.17 kg CO₂e per km",
  },
  {
    icon: Smartphone,
    per: 0.0085,
    unit: "",
    label: "smartphone charges",
    basis: "~12 Wh per charge on India's grid",
  },
  {
    icon: TreeDeciduous,
    per: 21,
    unit: "",
    label: "trees growing a full year to absorb it",
    basis: "~21 kg CO₂ per mature tree per year",
  },
  {
    icon: Plane,
    per: 172,
    unit: "",
    label: "one-way Delhi → Mumbai flights",
    basis: "~1,150 km at 0.15 kg per passenger-km",
  },
];

export function Equivalents({ totalKg }: { totalKg: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {EQUIVALENTS.map((e) => {
        const Icon = e.icon;
        const v = totalKg / e.per;
        return (
          <div
            key={e.label}
            className="rounded-xl border border-border/70 bg-background/40 p-3"
            title={e.basis}
          >
            <Icon className="size-4 text-emerald-500" />
            <p className="mt-2 text-xl font-semibold tabular-nums">
              {v >= 100 ? fmt0.format(v) : fmt.format(v)}
              {e.unit && (
                <span className="ml-1 text-sm font-normal text-muted-foreground">{e.unit}</span>
              )}
            </p>
            <p className="text-xs leading-4 text-muted-foreground">{e.label}</p>
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// "Where you sit": your yearly footprint on one scale with reference markers.
// ---------------------------------------------------------------------------
export type Marker = { label: string; tonnes: number; note?: string };

export function WhereYouSit({ yourTonnes, markers }: { yourTonnes: number; markers: Marker[] }) {
  const max = Math.max(16, yourTonnes * 1.12, ...markers.map((m) => m.tonnes * 1.05));
  const pct = (t: number) => `${Math.min(100, (t / max) * 100)}%`;
  const sorted = markers.toSorted((a, b) => a.tonnes - b.tonnes);
  const ticks = Array.from({ length: Math.floor(max / 4) + 1 }, (_, i) => i * 4);

  return (
    <div className="pt-12 pb-4">
      <div className="relative mx-3">
        {/* you */}
        <div
          className="absolute bottom-full mb-2 -translate-x-1/2 transition-all duration-700"
          style={{ left: pct(yourTonnes) }}
        >
          <div className="whitespace-nowrap rounded-lg bg-emerald-500 px-2.5 py-1 text-xs font-semibold text-white shadow-lg">
            You · {fmt.format(yourTonnes)} t
          </div>
          <div className="mx-auto h-2 w-0.5 bg-emerald-500" />
        </div>

        {/* track: green → amber → red reads as "lower is better" */}
        <div className="h-3 rounded-full bg-gradient-to-r from-emerald-500/70 via-amber-400/60 to-red-500/60" />
        <div
          className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-card bg-emerald-500 shadow transition-all duration-700"
          style={{ left: pct(yourTonnes) }}
        />

        {sorted.map((m, i) => (
          <div
            key={m.label}
            className="absolute top-full -translate-x-1/2 text-center"
            style={{ left: pct(m.tonnes) }}
            title={m.note}
          >
            <div className="mx-auto w-px bg-foreground/40" style={{ height: i % 2 ? 44 : 8 }} />
            <p className="whitespace-nowrap text-[11px] font-medium leading-4">{m.label}</p>
            <p className="text-[10px] leading-3 tabular-nums text-muted-foreground">
              {fmt.format(m.tonnes)} t
            </p>
          </div>
        ))}
      </div>
      <div className="relative mx-3 mt-24 h-3 whitespace-nowrap text-[10px] tabular-nums text-muted-foreground/70">
        {ticks.map((t) => (
          <span key={t} className="absolute -translate-x-1/2" style={{ left: pct(t) }}>
            {t} t
          </span>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Trend: monthly totals as a line with area, crosshair + tooltip on hover.
// ---------------------------------------------------------------------------
export function TrendChart({ points }: { points: { label: string; value: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 640;
  const H = 220;
  const P = { l: 40, r: 28, t: 12, b: 28 };
  const max = Math.max(1, ...points.map((p) => p.value)) * 1.15;
  const step = Math.ceil(max / 4 / 50) * 50 || 50;
  const yTicks = Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
  const x = (i: number) =>
    P.l + (points.length > 1 ? (i / (points.length - 1)) * (W - P.l - P.r) : (W - P.l - P.r) / 2);
  const y = (v: number) => H - P.b - (v / max) * (H - P.t - P.b);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.value)}`).join(" ");
  const area = `${line} L${x(points.length - 1)},${H - P.b} L${x(0)},${H - P.b} Z`;
  const h = hover != null ? points[hover] : null;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="Monthly footprint over time"
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const mx = ((e.clientX - r.left) / r.width) * W;
          let best = 0;
          points.forEach((_, i) => Math.abs(x(i) - mx) < Math.abs(x(best) - mx) && (best = i));
          setHover(best);
        }}
      >
        <defs>
          <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--viz-3)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--viz-3)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {yTicks.map((t) => (
          <g key={t}>
            <line
              x1={P.l}
              x2={W - P.r}
              y1={y(t)}
              y2={y(t)}
              stroke="currentColor"
              strokeOpacity="0.08"
            />
            <text
              x={P.l - 8}
              y={y(t) + 3}
              textAnchor="end"
              className="fill-muted-foreground text-[10px]"
            >
              {t}
            </text>
          </g>
        ))}
        {points.map((p, i) =>
          points.length <= 8 ||
          i % Math.ceil(points.length / 8) === 0 ||
          i === points.length - 1 ? (
            <text
              key={p.label}
              x={x(i)}
              y={H - 8}
              textAnchor="middle"
              className="fill-muted-foreground text-[10px]"
            >
              {p.label}
            </text>
          ) : null,
        )}
        <path d={area} fill="url(#trend-fill)" />
        <path d={line} fill="none" stroke="var(--viz-3)" strokeWidth="2" strokeLinejoin="round" />
        {h && (
          <line
            x1={x(hover!)}
            x2={x(hover!)}
            y1={P.t}
            y2={H - P.b}
            stroke="currentColor"
            strokeOpacity="0.25"
            strokeDasharray="3 3"
          />
        )}
        {points.map((p, i) => (
          <circle
            key={p.label}
            cx={x(i)}
            cy={y(p.value)}
            r={hover === i ? 5 : 3.5}
            fill="var(--viz-3)"
            stroke="var(--card)"
            strokeWidth="2"
          />
        ))}
      </svg>
      {h && (
        <div
          className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-lg"
          style={{ left: `${(x(hover!) / W) * 100}%` }}
        >
          <p className="text-muted-foreground">{h.label}</p>
          <p className="font-semibold tabular-nums">{fmt.format(h.value)} kg CO₂e</p>
        </div>
      )}
    </div>
  );
}
