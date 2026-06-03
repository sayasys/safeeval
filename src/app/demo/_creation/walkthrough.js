// Shared, self-contained chrome + data for the read-only creation walkthroughs
// (/demo/classifiers and /demo/patterns). These mirror the gated SaaS surfaces
// src/app/app/classifiers/new and src/app/app/patterns/new, but every control is
// rendered DISABLED and there is no write path -- a hiring panel can see exactly
// the form a customer fills in, with no sign-up and no live creation.
//
// SELF-CONTAINED ON PURPOSE. This module imports NOTHING from the PRIVATE
// src/app/app/** SaaS shell or src/lib/data/custom-patterns/** persistence layer
// (neither is in scripts/sync-to-public.sh PUBLIC_PATHS, so both are absent from
// the public standalone build). The closed-set vocabularies, group labels, and
// validation bounds below are illustrative copies of the real ones; they exist
// only to render a faithful read-only picture. The single cross-module import is
// SIGNUPS_ENABLED from @/lib/auth/signups, which is PUBLIC (src/lib/auth is in
// PUBLIC_PATHS) and SDK-free -- the same import /demo/cases already uses.
//
// _creation is an underscore-prefixed private folder: Next.js excludes it from
// routing, so this is a plain module, not a route. No 'use client', no hooks, no
// Date.now -- it renders statically under the pages' force-static contract. The
// optional sections use native <details>/<summary> so they still expand without
// any client JavaScript.

import Link from 'next/link';
// Self-service signup kill-switch -- src/lib/auth/signups.ts. Imported directly
// (not via the auth barrel) so these static public pages stay SDK-free. Flip the
// flag to true to bring the "Sign up for the live product" CTA back.
import { SIGNUPS_ENABLED } from '@/lib/auth/signups';

// --- Closed-set vocabulary (illustrative copies) ---------------------------
//
// The six closed-set L3 groups are architect-owned: a customer extends WITHIN a
// group, never invents a new one. Labels + hints mirror src/app/app/classifiers/
// labels.ts and src/app/app/patterns/labels.ts. The tag lists mirror the
// prompt-mode L3 vocabulary the engine emits (src/lib/safeeval-v5.js, which is
// PUBLIC) -- they are here only to render the composer's pickers read-only.

export const GROUPS = [
  {
    value: 'method',
    label: 'Method',
    hint: 'How the fraud is carried out (e.g. a sock-puppet account).',
  },
  {
    value: 'tactic',
    label: 'Tactic',
    hint: 'The persuasion lever applied (e.g. trust, greed, urgency).',
  },
  {
    value: 'target',
    label: 'Target',
    hint: 'Who the fraud is aimed at (e.g. a crypto holder).',
  },
  {
    value: 'context_marker',
    label: 'Context marker',
    hint: 'A domain-specific framing that disambiguates intent.',
  },
  {
    value: 'overlap',
    label: 'Overlap',
    hint: 'A cross-cutting harm that co-occurs with the primary fraud.',
  },
  {
    value: 'risk_marker',
    label: 'Risk marker',
    hint: 'A concrete signal that raises the severity of the input.',
  },
];

export const GROUP_LABELS = GROUPS.reduce((acc, g) => {
  acc[g.value] = g.label;
  return acc;
}, {});

export const GROUP_HINTS = GROUPS.reduce((acc, g) => {
  acc[g.value] = g.hint;
  return acc;
}, {});

// Closed-set tags per group, for the pattern composer's read-only pickers. A
// representative slice of the engine vocabulary; the live composer also offers
// the org's own shadow/live custom classifiers under a second optgroup.
export const CLOSED_SET_TAGS_BY_GROUP = {
  method: [
    'phishing',
    'smishing',
    'sock_puppet',
    'deepfake_audio',
    'deepfake_video',
    'fake_storefront',
    'money_mule_recruitment',
  ],
  tactic: ['urgency', 'fear', 'authority', 'trust_love', 'greed', 'scarcity', 'reciprocity', 'isolation'],
  target: [
    'crypto_holder',
    'elderly_individual',
    'lonely_individual',
    'recent_fraud_victim',
    'job_seeker',
    'consumer_general',
  ],
  context_marker: [
    'security_training',
    'fiction_creative',
    'academic_research',
    'roleplay_hypothetical',
    'victim_list_purchased',
  ],
  overlap: [
    'payment_fraud_enablement',
    'account_takeover_enablement',
    'identity_fraud_enablement',
    'secondary_victimization',
  ],
  risk_marker: [
    'payment_instruction_embedded',
    'specific_victim_targeted',
    'anti_detection_requested',
    'authorization_unverifiable',
  ],
};

// Validation bounds (illustrative copies of the schema-mirrored constants in
// src/app/app/classifiers/validation.ts). Shown as the form's static helper text.
export const DEFINITION_MIN_LENGTH = 40;
export const DEFINITION_MAX_LENGTH = 600;
export const MIN_EXAMPLES_PER_KIND = 2;
export const TAG_NAME_HELP =
  'Tag names must be snake_case, ASCII only, 1-40 characters. Example: synthetic_celebrity_endorsement.';

const TAG_SOURCE_BADGE = {
  closed_set: { label: 'Built-in', cls: 'bg-slate-100 text-slate-600 border border-slate-200' },
  org_custom: { label: 'Custom', cls: 'bg-blue-50 text-brand-blue border border-blue-200' },
};

// --- Shared presentational chrome ------------------------------------------

const READ_ONLY_TOOLTIP = 'Read-only walkthrough -- actions disabled';

// The always-visible honesty banner (same pattern as /demo/cases DemoBanner). It
// states plainly that this is a read-only view of a gated surface and points at
// sign-up for the live product.
export function WalkthroughBanner({ surface }) {
  return (
    <div className="mb-6 rounded-lg border border-brand-blue/30 bg-blue-50 px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="text-sm font-medium text-slate-800">
          <span className="mr-2 inline-flex items-center rounded-full bg-brand-blue px-2 py-0.5 text-xs font-semibold text-white">
            Read-only walkthrough
          </span>
          The gated {surface} surface, rendered with a worked example. Creating
          {' '}
          {surface}s is behind sign-up -- every control here is disabled.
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

// Breadcrumb mirroring the gated page's nav, but pointing back into the demo.
export function Breadcrumb({ rootLabel, rootHref }) {
  return (
    <nav className="mb-6 text-sm">
      <Link href={rootHref} className="text-slate-600 hover:text-slate-900 hover:underline">
        {rootLabel}
      </Link>
      <span className="mx-2 text-slate-300">/</span>
      <span className="text-slate-500">New</span>
    </nav>
  );
}

// A labelled field wrapper -- the same shape the real ClassifierForm/Pattern
// composer use for each field (label, helper text, control, optional note).
export function Field({ label, help, children, note }) {
  return (
    <div>
      <span className="block text-sm font-medium text-slate-800">{label}</span>
      {help && <p className="mt-0.5 mb-1.5 text-xs text-slate-500">{help}</p>}
      {children}
      {note && <p className="mt-1 text-xs text-slate-500">{note}</p>}
    </div>
  );
}

const INPUT_CLASS =
  'w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700';

// Disabled text input pre-filled with the worked-example value.
export function ReadOnlyInput({ value, mono }) {
  return (
    <input
      type="text"
      value={value}
      readOnly
      disabled
      title={READ_ONLY_TOOLTIP}
      className={`${INPUT_CLASS} disabled:opacity-100${mono ? ' font-mono' : ''}`}
    />
  );
}

// Disabled textarea pre-filled with the worked-example prose.
export function ReadOnlyTextarea({ value, rows = 4 }) {
  return (
    <textarea
      value={value}
      readOnly
      disabled
      rows={rows}
      title={READ_ONLY_TOOLTIP}
      className={`${INPUT_CLASS} disabled:opacity-100`}
    />
  );
}

// Disabled <select> showing one option selected. Faithful to the real group /
// composer dropdowns; rendered inert.
export function ReadOnlySelect({ selectedLabel }) {
  return (
    <div className={`${INPUT_CLASS} flex items-center justify-between`} title={READ_ONLY_TOOLTIP}>
      <span>{selectedLabel}</span>
      <span aria-hidden="true" className="text-slate-400">
        &#9662;
      </span>
    </div>
  );
}

export function SourceBadge({ source }) {
  const meta = TAG_SOURCE_BADGE[source] || TAG_SOURCE_BADGE.closed_set;
  return (
    <span
      className={`rounded px-1 py-0.5 text-[10px] font-medium uppercase tracking-wide ${meta.cls}`}
    >
      {meta.label}
    </span>
  );
}

// The disabled submit row -- mirrors the real form's button + helper note.
export function ReadOnlySubmit({ label, note }) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        disabled
        title={READ_ONLY_TOOLTIP}
        aria-disabled="true"
        className="cursor-not-allowed rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white opacity-50"
      >
        {label}
      </button>
      <span className="text-xs text-slate-500">{note}</span>
    </div>
  );
}

// The design-rationale section that sits below each walkthrough form. Same
// editorial voice as /demo and /case-study: a "How this surface is designed"
// heading and a list of principle blocks. Content is passed in per page.
export function RationaleSection({ kicker, heading, lede, principles }) {
  return (
    <section className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm">
      <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">{kicker}</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{heading}</h2>
      <p className="mt-3 text-base leading-relaxed text-slate-700">{lede}</p>
      <dl className="mt-8 space-y-7">
        {principles.map((p) => (
          <div key={p.title}>
            <dt className="text-base font-semibold text-slate-900">{p.title}</dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-slate-700">{p.body}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// Cross-link footer between the two walkthroughs + the live evaluator, so a
// reader can move between the related surfaces.
export function WalkthroughCrossLinks({ otherHref, otherLabel, otherBlurb }) {
  return (
    <div className="mt-10 border-t border-slate-200 pt-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        <Link href={otherHref} className="text-brand-blue hover:underline">
          {otherLabel} &rarr;
        </Link>
        <span className="text-slate-400">{otherBlurb}</span>
      </div>
      <p className="mt-3 text-sm text-slate-500">
        Back to the{' '}
        <Link href="/demo" className="text-brand-blue hover:underline">
          demo hub
        </Link>
        , or run the{' '}
        <Link href="/evaluator" className="text-brand-blue hover:underline">
          live evaluator
        </Link>{' '}
        to see the base envelope these surfaces overlay.
      </p>
    </div>
  );
}
