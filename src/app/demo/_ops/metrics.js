// Shared, self-contained operational-metrics presentation module. ONE source of
// truth for the illustrative ops dataset + the inline-SVG charts that render it.
//
// Two surfaces consume this module:
//   1. PUBLIC  /demo/operating-model  -- the portfolio-facing operating-model
//      artifact (src/app/demo/operating-model/page.js).
//   2. PRIVATE /app/dashboard         -- the gated ops working surface, via
//      src/components/dashboard/OperationalMetricsSection.js.
// Rendering BOTH from the same dataset means the public artifact is a faithful
// preview of the gated tool, not a divergent mock. The import direction is the
// allowed one (private dashboard imports this public module; never the reverse).
//
// SELF-CONTAINED ON PURPOSE. This module imports NOTHING -- no SafeEval lib, no
// SaaS shell, no charting dependency. The charts are hand-rolled inline SVG with
// a fixed viewBox (responsive via the container width), server-renderable with
// no 'use client', no hooks, no Date.now -- so it renders cleanly under the
// /demo pages' force-static contract. Native <title> elements give hover
// tooltips with zero JavaScript. ASCII-only, so it passes the public CI gate.
//
// _ops is an underscore-prefixed folder: Next.js excludes it from routing, so
// this is a plain module (the same pattern as ../_creation/walkthrough.js), and
// src/app/demo is in scripts/sync-to-public.sh PUBLIC_PATHS -- it ships public.
//
// HONESTY: every number below is ILLUSTRATIVE / representative, NOT live
// production data. The live account holds only a couple of cases, so a real
// chart would render thin and tell no story. Each chart carries a visible
// "Illustrative data" badge (IllustrativeBadge) -- the same discipline the
// gated System health tile uses for its "synthetic" rows. Nothing here is
// presented as a real production number.

// --- Illustrative dataset (eight weeks of weekly snapshots) -----------------
//
// The numbers are authored to tell one coherent ops story: intake spikes in
// W3-W4, backlog and SLA breaches peak with it, then an operating response
// (added review capacity + classifier-threshold tuning fed by the disagree
// loop) pulls breach rate and reviewer disagreement down while throughput
// overtakes intake and the backlog drains. This is the story an ops lead reads
// off a queue-health board -- which is exactly what these charts demonstrate.

export const WEEKS = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'];

export const OPS_METRICS = {
  // Cases opened vs resolved each week. Queue health + throughput: when the
  // resolved bar clears the opened bar (W5 onward) the team is draining the
  // queue rather than falling behind.
  opened: [38, 52, 61, 74, 69, 58, 47, 44],
  resolved: [30, 44, 50, 62, 70, 66, 55, 49],
  // Open cases at each week's end -- the backlog / capacity signal. Peaks at
  // W4 (59) then drains as throughput overtakes intake.
  backlog: [28, 36, 47, 59, 58, 50, 42, 37],
  // Share of resolved cases that breached their SLA resolution window. The
  // bottleneck signal: peaks at W4 (19%), recovers to 5% by W8.
  breachPct: [8, 11, 15, 19, 14, 9, 6, 5],
  // Share of resolved cases where the reviewer's verdict disagreed with the
  // engine (resolution = 'disagree'). A false-positive proxy + the quality
  // signal: trends down (22% -> 9%) as classifier-edit feedback tunes the
  // engine toward the reviewers.
  disagreePct: [22, 20, 18, 15, 13, 11, 10, 9],
};

// --- Palette (explicit hex; SVG strokes/fills cannot use Tailwind classes) ---
const COLORS = {
  blue: '#2563eb',
  emerald: '#059669',
  amber: '#d97706',
  red: '#dc2626',
  slate: '#94a3b8',
  grid: '#e2e8f0',
};

// --- SVG geometry -----------------------------------------------------------
// One fixed coordinate space for every chart; the container controls on-screen
// size. Plot area is inset for the y-tick labels (left) and x-week labels
// (bottom).
const VB_W = 320;
const VB_H = 140;
const PAD = { left: 30, right: 8, top: 10, bottom: 22 };
const PLOT = {
  x0: PAD.left,
  x1: VB_W - PAD.right,
  y0: PAD.top,
  y1: VB_H - PAD.bottom,
};
const PLOT_W = PLOT.x1 - PLOT.x0;
const PLOT_H = PLOT.y1 - PLOT.y0;

// Evenly spaced x for the i-th of n points (centered band for bars/lines).
function xAt(i, n) {
  if (n <= 1) return PLOT.x0 + PLOT_W / 2;
  return PLOT.x0 + (PLOT_W * i) / (n - 1);
}

// Map a value in [min,max] to a y pixel (inverted: high value -> low y).
function yAt(v, min, max) {
  const span = max - min || 1;
  return PLOT.y1 - ((v - min) / span) * PLOT_H;
}

// "Nice" upper bound a little above the data max so the peak does not touch the
// ceiling. Rounds up to the next multiple of `step`.
function niceMax(values, step) {
  const m = Math.max(...values);
  return Math.ceil((m * 1.1) / step) * step;
}

// X-axis week labels. Eight labels would crowd a 320-wide viewBox, so we thin
// to every other one (W1, W3, W5, W7) plus the last.
function XAxis({ n }) {
  const show = new Set([0, 2, 4, 6, n - 1]);
  return (
    <g>
      {WEEKS.slice(0, n).map((w, i) =>
        show.has(i) ? (
          <text
            key={w}
            x={xAt(i, n)}
            y={VB_H - 6}
            textAnchor="middle"
            fontSize="8"
            fill={COLORS.slate}
          >
            {w}
          </text>
        ) : null,
      )}
    </g>
  );
}

// Y-axis: a baseline tick (min) and a top tick (max), with a faint gridline at
// the top so the plot reads against a scale.
function YAxis({ min, max, unit }) {
  const fmt = (v) => `${v}${unit || ''}`;
  return (
    <g>
      <line
        x1={PLOT.x0}
        y1={PLOT.y0}
        x2={PLOT.x1}
        y2={PLOT.y0}
        stroke={COLORS.grid}
        strokeWidth="1"
      />
      <line
        x1={PLOT.x0}
        y1={PLOT.y1}
        x2={PLOT.x1}
        y2={PLOT.y1}
        stroke={COLORS.grid}
        strokeWidth="1"
      />
      <text x={PLOT.x0 - 4} y={PLOT.y0 + 3} textAnchor="end" fontSize="8" fill={COLORS.slate}>
        {fmt(max)}
      </text>
      <text x={PLOT.x0 - 4} y={PLOT.y1} textAnchor="end" fontSize="8" fill={COLORS.slate}>
        {fmt(min)}
      </text>
    </g>
  );
}

// --- Public chart components ------------------------------------------------

// The always-visible honesty badge. Amber, with a dot, so a reader can never
// mistake an illustrative chart for live production numbers. Mirrors the
// "synthetic" labeling on the gated System health tile.
export function IllustrativeBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-500" />
      Illustrative data
    </span>
  );
}

// A single-series trend line over the weeks, with a soft area fill. Used for
// the backlog, breach-rate, and disagreement-rate charts. `color` is a key of
// COLORS; `unit` (e.g. '%') is appended to the y ticks and tooltips.
export function TrendChart({ values, color = 'blue', unit = '', step = 10 }) {
  const n = values.length;
  const max = niceMax(values, step);
  const min = 0;
  const stroke = COLORS[color] || COLORS.blue;
  const pts = values.map((v, i) => [xAt(i, n), yAt(v, min, max)]);
  const line = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${line} L${pts[n - 1][0].toFixed(1)},${PLOT.y1} L${pts[0][0].toFixed(1)},${PLOT.y1} Z`;

  return (
    <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="w-full" role="img" preserveAspectRatio="xMidYMid meet">
      <YAxis min={min} max={max} unit={unit} />
      <path d={area} fill={stroke} fillOpacity="0.08" />
      <path d={line} fill="none" stroke={stroke} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2.5" fill={stroke}>
          <title>{`${WEEKS[i]}: ${values[i]}${unit}`}</title>
        </circle>
      ))}
      <XAxis n={n} />
    </svg>
  );
}

// Two series as side-by-side bars per week. Used for opened vs resolved
// (intake vs throughput). `a`/`b` are {label, values, color-key}.
export function GroupedBarChart({ a, b, step = 20 }) {
  const n = a.values.length;
  const max = niceMax([...a.values, ...b.values], step);
  const min = 0;
  const colA = COLORS[a.color] || COLORS.slate;
  const colB = COLORS[b.color] || COLORS.blue;
  // Band per week; two bars share it with a small inner gap.
  const band = PLOT_W / n;
  const barW = Math.min(10, (band * 0.6) / 2);
  const cx = (i) => PLOT.x0 + band * (i + 0.5);

  return (
    <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="w-full" role="img" preserveAspectRatio="xMidYMid meet">
      <YAxis min={min} max={max} unit="" />
      {a.values.map((va, i) => {
        const vb = b.values[i];
        const yA = yAt(va, min, max);
        const yB = yAt(vb, min, max);
        const center = cx(i);
        return (
          <g key={i}>
            <rect x={center - barW - 1} y={yA} width={barW} height={PLOT.y1 - yA} fill={colA} rx="1">
              <title>{`${WEEKS[i]} ${a.label}: ${va}`}</title>
            </rect>
            <rect x={center + 1} y={yB} width={barW} height={PLOT.y1 - yB} fill={colB} rx="1">
              <title>{`${WEEKS[i]} ${b.label}: ${vb}`}</title>
            </rect>
          </g>
        );
      })}
      <XAxis n={n} />
    </svg>
  );
}

// A small inline legend (colored dots + labels) for the grouped-bar chart.
export function Legend({ items }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
      {items.map((it) => (
        <span key={it.label} className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-sm"
            style={{ backgroundColor: COLORS[it.color] || COLORS.slate }}
          />
          {it.label}
        </span>
      ))}
    </div>
  );
}

// A consistent card wrapper: a header row (title + ops-concept tag + the
// illustrative badge), the chart, and a one-line caption explaining what the
// chart shows and the ops concept it maps to.
export function MetricCard({ title, concept, caption, children }) {
  return (
    <figure className="flex flex-col rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <figcaption className="mb-3">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <IllustrativeBadge />
        </div>
        {concept && (
          <p className="mt-1 text-[11px] font-medium uppercase tracking-wide text-brand-blue">
            {concept}
          </p>
        )}
      </figcaption>
      <div className="flex-1">{children}</div>
      {caption && <p className="mt-3 text-xs leading-relaxed text-slate-500">{caption}</p>}
    </figure>
  );
}

// The four ops charts as a self-describing config, so both the public artifact
// and the gated dashboard render the identical set in the identical order.
export const OPS_CHARTS = [
  {
    key: 'throughput',
    title: 'Intake vs throughput',
    concept: 'Workflow health',
    caption:
      'Cases opened vs resolved each week. From W5 the resolved bars clear the opened bars -- the team is draining the queue, not falling behind.',
  },
  {
    key: 'backlog',
    title: 'Open backlog',
    concept: 'Capacity signal',
    caption:
      'Open cases at each week-end. Peaks at the W4 intake spike, then drains as throughput overtakes intake -- the capacity headroom an ops lead watches.',
  },
  {
    key: 'breach',
    title: 'SLA breach rate',
    concept: 'Bottleneck',
    caption:
      'Share of resolved cases that missed their SLA resolution window. The W4 peak (19%) is the bottleneck; it recovers to 5% after the operating response.',
  },
  {
    key: 'disagree',
    title: 'Reviewer disagreement',
    concept: 'Quality / false-positive proxy',
    caption:
      'Share of resolved cases where the reviewer overruled the engine (resolution = disagree). Trends down as classifier-edit feedback tunes the engine toward reviewers.',
  },
];

// Render one chart by key -- the shared switch both surfaces call so the chart
// choice lives in exactly one place.
export function OpsChartByKey({ chartKey }) {
  switch (chartKey) {
    case 'throughput':
      return (
        <>
          <GroupedBarChart
            a={{ label: 'Opened', values: OPS_METRICS.opened, color: 'slate' }}
            b={{ label: 'Resolved', values: OPS_METRICS.resolved, color: 'emerald' }}
            step={20}
          />
          <div className="mt-2">
            <Legend
              items={[
                { label: 'Opened', color: 'slate' },
                { label: 'Resolved', color: 'emerald' },
              ]}
            />
          </div>
        </>
      );
    case 'backlog':
      return <TrendChart values={OPS_METRICS.backlog} color="blue" step={20} />;
    case 'breach':
      return <TrendChart values={OPS_METRICS.breachPct} color="red" unit="%" step={5} />;
    case 'disagree':
      return <TrendChart values={OPS_METRICS.disagreePct} color="amber" unit="%" step={5} />;
    default:
      return null;
  }
}
