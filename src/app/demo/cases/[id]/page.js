// PUBLIC read-only case-management walkthrough -- detail view (visual-demos memo,
// Option D). Mirrors the gated /app/cases/[id] two-column layout (engine verdict
// + payload + timeline on the left, the action surface on the right) but the
// action surface is rendered DISABLED and there is no write path.
//
// generateStaticParams + force-static prerender one HTML file per fixture case
// at build time. An unknown id 404s via notFound().
//
// PUBLIC surface -- src/app/demo is in PUBLIC_PATHS. Self-contained: no imports
// from the PRIVATE case-mgmt component tree or data layer.

import Link from 'next/link';
import { notFound } from 'next/navigation';
import Nav from '../../../../components/landing/Nav';
import Footer from '../../../../components/landing/Footer';
import { DEMO_CASES, getDemoCase } from '../fixtures';
import {
  DemoBanner,
  StatusPill,
  PriorityPill,
  TypePill,
  ReadOnlyActionPanel,
  DemoTimeline,
} from '../demo-ui';

export const dynamic = 'force-static';

export function generateStaticParams() {
  return DEMO_CASES.map((c) => ({ id: c.id }));
}

export function generateMetadata({ params }) {
  const c = getDemoCase(params.id);
  if (!c) return { title: 'Case not found -- SafeEval' };
  return {
    title: `${c.ref} -- case management demo -- SafeEval`,
    description: c.subject,
  };
}

function Card({ title, children }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-sm text-slate-800">{value || '--'}</dd>
    </div>
  );
}

export default function DemoCaseDetailPage({ params }) {
  const c = getDemoCase(params.id);
  if (!c) notFound();

  return (
    <main className="min-h-screen bg-tool text-slate-800">
      <Nav current="/demo/cases" />
      <div className="mx-auto w-full max-w-6xl px-6 py-12">
        <DemoBanner />

        <Link
          href="/demo/cases"
          className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900 hover:underline"
        >
          &larr; Back to cases
        </Link>

        {/* Header */}
        <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-xs text-slate-500">Case #{c.ref}</p>
            <h1 className="mt-1 text-2xl font-semibold text-slate-900">{c.subject}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500">
              <TypePill caseType={c.caseType} />
              <span>Source: {c.source}</span>
              <span aria-hidden="true">&middot;</span>
              <span>Created {c.created}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusPill status={c.status} />
            <PriorityPill priority={c.priority} />
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* Left 2/3 */}
          <div className="space-y-6 lg:col-span-2">
            <Card title="Engine verdict">
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Disposition" value={c.engineDisposition} />
                <Field label="Case type" value={c.caseType} />
              </dl>
              <p className="mt-3 rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700">
                {c.engineReason}
              </p>
            </Card>

            <Card title="Case summary">
              <p className="text-sm leading-relaxed text-slate-700">{c.summary}</p>
              <p className="mt-3 text-xs text-slate-400">
                Drawn from the public case-study writeup. Sensitive details are
                redacted; the live product redacts payloads before anything is
                stored.
              </p>
            </Card>

            <Card title="Timeline">
              <DemoTimeline events={c.timeline} />
            </Card>
          </div>

          {/* Right 1/3 -- read-only action surface */}
          <div className="lg:col-span-1">
            <ReadOnlyActionPanel caseRow={c} />
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}
