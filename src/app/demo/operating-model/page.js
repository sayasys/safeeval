// PUBLIC operating-model artifact -- a visible representation of how a signal
// becomes a resolved case: the five-stage lifecycle (detection -> triage ->
// review -> escalation -> resolution), the P0-P3 SLA tiers, ownership at each
// stage, the escalation + feedback paths, and an operational-metrics board.
//
// WHY PUBLIC (and not gated under /app): this is portfolio evidence for a
// hiring panel. The operating model is the most legible single artifact of the
// "ops muscle" SafeEval demonstrates, so it should be visible WITHOUT a login.
// It lives under src/app/demo, which is in scripts/sync-to-public.sh
// PUBLIC_PATHS, and is surfaced from the /demo hub.
//
// Static by construction: no cookies()/headers(), no hooks, no Date.now.
// force-static makes the prerender contract explicit.
//
// SELF-CONTAINED: imports only next/link, the shared landing Nav/Footer, and the
// self-contained ../_ops/metrics module (also under src/app/demo, also public).
// It imports NOTHING from the PRIVATE src/app/app/** SaaS shell or
// src/lib/data/** -- so the public standalone build stays clean and no SaaS-only
// logic leaks. The lifecycle vocabulary + SLA windows below are faithful copies
// of the real schema (M17/M18 + src/lib/types/cases.ts); the metric numbers are
// illustrative and labeled as such (see ../_ops/metrics.js).

import Link from 'next/link';
import Nav from '../../../components/landing/Nav';
import Footer from '../../../components/landing/Footer';
import { OPS_CHARTS, OpsChartByKey, MetricCard, IllustrativeBadge } from '../_ops/metrics';

export const dynamic = 'force-static';

export const metadata = {
  title: 'Operating model -- SafeEval',
  description:
    'How SafeEval turns a signal into a resolved case: the five-stage case lifecycle, P0-P3 SLA tiers, ownership and escalation at each stage, and an operational-metrics board. The lifecycle and SLA windows are the live schema; the metric numbers are illustrative.',
};

// --- The case lifecycle (faithful to M17/M18 + src/lib/types/cases.ts) ------
//
// Each stage names what happens, who owns it, and the exact schema vocabulary
// the stage moves through -- so the artifact is a real map of the product, not
// a generic flow diagram.
const STAGES = [
  {
    n: 1,
    name: 'Detection',
    owner: 'Classifier (automated)',
    what:
      "The five-stage engine evaluates every input and emits one of four dispositions. allow and safe_completion need no human; human_review opens a case, and block opens one held for confirmation.",
    schema: [
      ['engine_disposition', 'allow / safe_completion / human_review / block'],
      ['source', 'evaluator / signal_detail / manual'],
    ],
  },
  {
    n: 2,
    name: 'Triage',
    owner: 'Queue / ops lead',
    what:
      'A new case is stamped with a priority derived from the disposition, which starts its SLA response and resolution clocks on insert. The ops lead routes and assigns it.',
    schema: [
      ['priority', 'P0-P3 (default P2)'],
      ['status', 'open'],
      ['sla_response_due_at / sla_resolution_due_at', 'set by a DB trigger'],
    ],
  },
  {
    n: 3,
    name: 'Review',
    owner: 'Reviewer / analyst',
    what:
      'A reviewer picks the case up, reads the engine verdict and payload, and applies one of four resolution verbs. The pick-up itself is recorded.',
    schema: [
      ['status', 'in_review'],
      ['assigned_to_user_id', 'the reviewer'],
      ['resolution', 'agreed / disagree / dismissed / escalated'],
    ],
  },
  {
    n: 4,
    name: 'Escalation',
    owner: 'Senior reviewer / legal',
    what:
      'Cross-org, legally sensitive, or P0 cases escalate out of the standard queue. Escalation is a first-class resolution verb, not a dead end -- the case stays on the books as escalated.',
    schema: [
      ['resolution', 'escalated'],
      ['status', 'escalated_external'],
      ['legal access', 'legal-report-access runbook + M10 access log'],
    ],
  },
  {
    n: 5,
    name: 'Resolution',
    owner: 'Reviewer + feedback aggregation (automated)',
    what:
      'agreed / disagree / dismissed close the case and stamp resolved_at. Every transition appends to the immutable case_events trail. A disagree -- and any per-strike classifier edit -- feeds the loop that tunes the engine.',
    schema: [
      ['status', 'resolved'],
      ['resolved_at', 'stamped'],
      ['case_events', 'created / assigned / resolved / classifier_edit ... (append-only)'],
    ],
  },
];

// --- SLA tiers (the exact windows from M17 compute_sla_* functions) ---------
//
// The response/resolution windows are the live schema values, NOT illustrative.
// The trigger column reflects the real disposition -> priority mapping
// (priorityForDisposition in src/lib/data/cases.ts): block -> P1,
// human_review / safe_completion -> P2, allow -> P3. P0 is never auto-assigned
// by the engine -- it is an ops-lead escalation tier.
const SLA_TIERS = [
  {
    tier: 'P0',
    response: '1 hour',
    resolution: '4 hours',
    trigger: 'Manual escalation only -- active or imminent harm. The engine never auto-assigns P0.',
    tone: 'bg-red-100 text-red-700 border-red-200',
  },
  {
    tier: 'P1',
    response: '4 hours',
    resolution: '24 hours',
    trigger: 'Engine disposition = block (held for human confirmation).',
    tone: 'bg-orange-100 text-orange-700 border-orange-200',
  },
  {
    tier: 'P2',
    response: '24 hours',
    resolution: '72 hours',
    trigger: 'Default. human_review, or an OSINT new-TTP proposal routed to review.',
    tone: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  {
    tier: 'P3',
    response: '72 hours',
    resolution: '168 hours (7 days)',
    trigger: 'Lowest urgency -- an allow held for audit, or a low-signal OSINT item.',
    tone: 'bg-slate-100 text-slate-600 border-slate-200',
  },
];

// The honesty banner: states plainly which parts are the live schema and which
// are illustrative, so a reviewer is never misled about the metric numbers.
function ProvenanceBanner() {
  return (
    <div className="mb-8 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
      <p className="text-sm text-slate-700">
        <span className="mr-2 inline-flex items-center rounded-full bg-slate-700 px-2 py-0.5 text-xs font-semibold text-white">
          How to read this
        </span>
        The lifecycle stages and the P0-P3 SLA windows are the{' '}
        <span className="font-medium text-slate-900">live product schema</span> (the
        case-management tables and SLA functions that run in production). The
        operational-metrics charts further down use{' '}
        <span className="font-medium text-slate-900">illustrative data</span>, clearly
        badged -- the live account holds only a couple of real cases, so a real chart
        would render thin and tell no story.
      </p>
    </div>
  );
}

// One lifecycle stage card. On wide screens the five cards sit in a row with a
// connector arrow between them (the flow); they stack on mobile.
function StageCard({ stage, isLast }) {
  return (
    <li className="relative flex flex-col rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-blue text-xs font-semibold text-white">
          {stage.n}
        </span>
        <h3 className="text-base font-semibold text-slate-900">{stage.name}</h3>
      </div>
      <p className="mt-1 text-[11px] font-medium uppercase tracking-wide text-slate-500">
        {stage.owner}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate-700">{stage.what}</p>
      <dl className="mt-3 space-y-1 border-t border-slate-100 pt-3">
        {stage.schema.map(([k, v]) => (
          <div key={k} className="text-xs">
            <dt className="font-mono text-slate-500">{k}</dt>
            <dd className="font-mono text-slate-700">{v}</dd>
          </div>
        ))}
      </dl>
      {/* Flow connector -- a right-pointing arrow on lg, a down-pointing one on
          smaller stacked layouts. Decorative only. */}
      {!isLast && (
        <>
          <span
            aria-hidden="true"
            className="absolute -right-3 top-1/2 hidden -translate-y-1/2 text-slate-300 lg:block"
          >
            &rarr;
          </span>
          <span
            aria-hidden="true"
            className="mx-auto mt-2 block text-slate-300 lg:hidden"
          >
            &darr;
          </span>
        </>
      )}
    </li>
  );
}

export default function OperatingModelPage() {
  return (
    <main className="min-h-screen bg-tool text-slate-800">
      <Nav current="/demo/operating-model" />
      <div className="mx-auto w-full max-w-5xl px-6 py-16 md:py-20">
        <header className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Operating model
          </p>
          <h1 className="mt-3 text-4xl md:text-5xl font-semibold tracking-tight text-slate-900 leading-[1.1]">
            How a signal becomes a resolved case
          </h1>
          <p className="mt-5 text-lg text-slate-700 leading-relaxed">
            SafeEval is not just a classifier -- it is a review operation. This is
            the operating model that runs it: the case lifecycle, the SLA tiers
            that govern it, who owns each stage, and the operational metrics an ops
            lead manages it by.
          </p>
        </header>

        <div className="mt-10">
          <ProvenanceBanner />
        </div>

        {/* Section 1 -- the lifecycle flow */}
        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            The case lifecycle
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
            Every input runs the same path. The engine handles detection; a human
            owns the judgment; the system keeps an append-only record of every
            transition. Each card names the stage owner and the exact schema
            vocabulary the stage moves through.
          </p>
          <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
            {STAGES.map((s, i) => (
              <StageCard key={s.n} stage={s} isLast={i === STAGES.length - 1} />
            ))}
          </ol>

          {/* The feedback loop -- the thing that makes it an operating MODEL and
              not a one-way pipe. */}
          <div className="mt-6 rounded-lg border border-brand-blue/30 bg-blue-50 p-4">
            <h3 className="text-sm font-semibold text-slate-900">
              The loop that closes it
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              Resolution is not the end. A{' '}
              <span className="font-mono text-xs">disagree</span> verdict and every
              per-strike <span className="font-mono text-xs">classifier_edit</span>{' '}
              flow into feedback aggregation, which proposes engine adjustments that
              feed back into <span className="font-medium">detection</span>. That is
              why the reviewer-disagreement metric below trends down over time: the
              operation learns from its own queue.
            </p>
          </div>
        </section>

        {/* Section 2 -- SLA tiers */}
        <section className="mt-14">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
              SLA tiers
            </h2>
            <span className="text-xs font-medium uppercase tracking-wide text-emerald-700">
              Live schema (M17)
            </span>
          </div>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
            Priority sets two clocks per case -- a response window (acknowledge and
            assign) and a resolution window (close it out). These windows are the
            exact values the production SLA functions compute.
          </p>
          <div className="mt-6 overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3 font-semibold">Tier</th>
                  <th className="px-4 py-3 font-semibold">Response</th>
                  <th className="px-4 py-3 font-semibold">Resolution</th>
                  <th className="px-4 py-3 font-semibold">What lands here</th>
                </tr>
              </thead>
              <tbody>
                {SLA_TIERS.map((t) => (
                  <tr key={t.tier} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-semibold ${t.tone}`}
                      >
                        {t.tier}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">{t.response}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{t.resolution}</td>
                    <td className="px-4 py-3 text-slate-600">{t.trigger}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 3 -- operational metrics board */}
        <section className="mt-14">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
              Operational metrics
            </h2>
            <IllustrativeBadge />
          </div>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
            The board an ops lead runs the queue by: is intake outpacing
            throughput, is the backlog growing, are we breaching SLA, and is the
            engine drifting from reviewer judgment. Eight weeks of weekly
            snapshots. These numbers are{' '}
            <span className="font-medium text-slate-900">illustrative</span> -- the
            same dataset the gated dashboard renders -- so the shape of an ops
            story is visible without exposing customer case data.
          </p>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {OPS_CHARTS.map((c) => (
              <MetricCard key={c.key} title={c.title} concept={c.concept} caption={c.caption}>
                <OpsChartByKey chartKey={c.key} />
              </MetricCard>
            ))}
          </div>
        </section>

        {/* Cross-links back into the demo family */}
        <div className="mt-12 border-t border-slate-200 pt-6">
          <p className="text-sm text-slate-500">
            See the surfaces this model runs on: the{' '}
            <Link href="/demo/cases" className="text-brand-blue hover:underline">
              case-management walkthrough
            </Link>
            , the{' '}
            <Link href="/evaluator" className="text-brand-blue hover:underline">
              live evaluator
            </Link>{' '}
            that opens cases, or the{' '}
            <Link href="/demo" className="text-brand-blue hover:underline">
              demo hub
            </Link>
            .
          </p>
        </div>
      </div>
      <Footer />
    </main>
  );
}
