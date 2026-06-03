// Server-safe presentational chrome for the read-only /demo/cases walkthrough.
// No 'use client', no hooks, no Date.now -- every piece renders statically so the
// route prerenders. The look mirrors the gated /app/cases surface; the logic is
// re-implemented here (not imported from the PRIVATE src/components/cases/**) so
// this PUBLIC route stays self-contained and the public standalone build is
// clean.

import Link from 'next/link';
import {
  STATUS_META,
  PRIORITY_META,
  TYPE_META,
  RESOLUTION_LABELS,
  RESOLVE_VERBS,
  pillClass,
} from './fixtures';
// Self-service signup kill-switch -- src/lib/auth/signups.ts. Imported directly
// (not via the auth barrel) so this static public route stays SDK-free. Flip the
// flag to true to bring the "Sign up for the live product" CTA back.
import { SIGNUPS_ENABLED } from '@/lib/auth/signups';

// The always-visible honesty banner (memo risk #1 mitigation). It states plainly
// that this is a read-only demo and points at sign-up for the live product.
export function DemoBanner() {
  return (
    <div className="mb-6 rounded-lg border border-brand-blue/30 bg-blue-50 px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="text-sm font-medium text-slate-800">
          <span className="mr-2 inline-flex items-center rounded-full bg-brand-blue px-2 py-0.5 text-xs font-semibold text-white">
            Read-only demo
          </span>
          A walkthrough of the case-management surface with seeded cases. The live
          product is behind sign-up -- actions are disabled here.
        </p>
        {/* Sign up CTA -- hidden while self-service signup is closed
            (src/lib/auth/signups.ts). Flip SIGNUPS_ENABLED to restore it. */}
        {SIGNUPS_ENABLED && (
          <Link
            href="/signup"
            className="inline-flex shrink-0 items-center rounded-md bg-brand-blue px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-blue/90"
          >
            Sign up for the live product
          </Link>
        )}
      </div>
    </div>
  );
}

export function StatusPill({ status }) {
  const meta = STATUS_META[status];
  if (!meta) return <span className="text-xs text-slate-500">{status}</span>;
  return <span className={pillClass(meta)}>{meta.label}</span>;
}

export function PriorityPill({ priority }) {
  const meta = PRIORITY_META[priority];
  if (!meta) return <span className="text-xs text-slate-500">{priority}</span>;
  return <span className={pillClass(meta)}>{meta.label}</span>;
}

export function TypePill({ caseType }) {
  const meta = TYPE_META[caseType];
  if (!meta) return <span className="text-xs text-slate-500">{caseType}</span>;
  return <span className={pillClass(meta)}>{meta.label}</span>;
}

// The read-only action surface -- the four resolve verbs rendered DISABLED, with a
// tooltip explaining why. Mirrors the gated CaseActionSurface so a reviewer sees
// exactly the decision the real product asks for, minus the ability to write.
const VERB_INTENT_CLASS = {
  primary: 'border-brand-blue bg-brand-blue text-white',
  neutral: 'border-slate-200 bg-white text-slate-700',
  warn: 'border-amber-300 bg-amber-50 text-amber-800',
  danger: 'border-red-300 bg-white text-red-700',
};

const READ_ONLY_TOOLTIP = 'Read-only demo -- actions disabled';

export function ReadOnlyActionPanel({ caseRow }) {
  const resolved = caseRow.status === 'resolved' || caseRow.status === 'escalated_external';
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
        Actions
      </h3>
      {resolved ? (
        <div>
          <p className="text-sm font-medium text-slate-900">
            {caseRow.resolution
              ? RESOLUTION_LABELS[caseRow.resolution] || caseRow.resolution
              : 'Resolved'}
          </p>
          {caseRow.reviewerNote && (
            <p className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-600">
              {caseRow.reviewerNote}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-2" title={READ_ONLY_TOOLTIP}>
          {RESOLVE_VERBS.map((v) => (
            <button
              key={v.resolution}
              type="button"
              disabled
              title={READ_ONLY_TOOLTIP}
              aria-disabled="true"
              className={`w-full cursor-not-allowed rounded-md border px-4 py-2 text-sm font-medium opacity-50 ${VERB_INTENT_CLASS[v.intent]}`}
            >
              {v.label}
            </button>
          ))}
          {caseRow.reviewerNote && (
            <p className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-600">
              {caseRow.reviewerNote}
            </p>
          )}
        </div>
      )}
      <p className="mt-3 text-xs text-slate-400">{READ_ONLY_TOOLTIP}.</p>
    </section>
  );
}

// Static event timeline -- same shape as the gated CaseTimeline, fed from the
// fixture's static event list (newest-first ordering preserved).
export function DemoTimeline({ events }) {
  if (!events || events.length === 0) {
    return <p className="text-sm text-slate-500">No activity recorded for this case.</p>;
  }
  return (
    <ol className="space-y-4">
      {[...events].reverse().map((e, i) => (
        <li key={i} className="flex gap-3">
          <span
            className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[10px] font-semibold text-slate-600"
            aria-hidden="true"
          >
            {e.actor === 'System' ? 'SY' : 'RV'}
          </span>
          <div className="min-w-0">
            <p className="text-sm text-slate-700">
              <span className="font-medium text-slate-900">{e.actor}</span> {e.verb}
            </p>
            {e.detail && (
              <p className="mt-1 rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-600">
                {e.detail}
              </p>
            )}
            <p className="mt-1 text-xs text-slate-400">{e.when}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
