// PUBLIC read-only walkthrough of the gated pattern-composer creation surface
// (src/app/app/patterns/new). Renders the real composer -- pattern name, a
// free-form typology, the read-only Subset match-mode display, and the
// centerpiece per-L3-group component picker -- pre-filled with a worked example
// and every control disabled. No auth, no DB, no write path.
//
// Static by construction: no cookies()/headers(), no hooks. force-static makes
// the prerender contract explicit.
//
// PUBLIC surface -- src/app/demo is in scripts/sync-to-public.sh PUBLIC_PATHS.
// Self-contained: it imports only next/link, the shared landing Nav/Footer, and
// the self-contained ../_creation/walkthrough module. It imports NOTHING from the
// PRIVATE src/app/app/patterns/** composer or src/lib/data/custom-patterns/**, so
// the public standalone build stays clean and no SaaS-only logic leaks.

import Nav from '../../../components/landing/Nav';
import Footer from '../../../components/landing/Footer';
import {
  GROUPS,
  CLOSED_SET_TAGS_BY_GROUP,
  WalkthroughBanner,
  Breadcrumb,
  Field,
  ReadOnlyInput,
  ReadOnlySubmit,
  SourceBadge,
  RationaleSection,
  WalkthroughCrossLinks,
} from '../_creation/walkthrough';

export const dynamic = 'force-static';

export const metadata = {
  title: 'Pattern composer walkthrough -- SafeEval',
  description:
    'A read-only walkthrough of the SafeEval pattern composer: a named combination of closed-set and custom L3 tags that matches when every tag it names is present. The live product is behind sign-up.',
};

// The worked example: the crypto-exchange "romance-crypto cross-pollination"
// pattern from the scoping memo. Every component is an architect-owned closed-set
// tag except the context marker, which is the org's own custom classifier (the
// one defined in the /demo/classifiers walkthrough) -- so the example shows both
// tag sources composed together.
const EXAMPLE = {
  name: 'Romance-crypto cross-pollination',
  typology: 'investment_fraud',
  // group value -> selected components. tournament_promo_pretext is org_custom;
  // the rest are closed_set.
  components: {
    method: [{ tag: 'sock_puppet', source: 'closed_set' }],
    tactic: [{ tag: 'trust_love', source: 'closed_set' }],
    target: [{ tag: 'crypto_holder', source: 'closed_set' }],
    context_marker: [{ tag: 'tournament_promo_pretext', source: 'org_custom' }],
    overlap: [{ tag: 'payment_fraud_enablement', source: 'closed_set' }],
    risk_marker: [{ tag: 'payment_instruction_embedded', source: 'closed_set' }],
  },
};

const COMPONENT_COUNT = Object.values(EXAMPLE.components).reduce(
  (n, rows) => n + rows.length,
  0,
);

// One L3 group's composer: header + hint, the selected components as removable
// chips with a source badge, and a disabled "Add a tag" dropdown. Mirrors the
// gated GroupComposer, rendered inert.
function GroupComposer({ group }) {
  const selected = EXAMPLE.components[group.value] || [];
  const closedCount = (CLOSED_SET_TAGS_BY_GROUP[group.value] || []).length;
  return (
    <div className="rounded-md border border-slate-200 bg-slate-50/40 px-4 py-3">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-slate-800">{group.label}</span>
        <span className="text-xs text-slate-400">{group.hint}</span>
      </div>

      {selected.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {selected.map((c) => (
            <li
              key={c.tag}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white py-1 pl-2 pr-1 text-sm"
            >
              <span className="font-mono text-slate-700">{c.tag}</span>
              <SourceBadge source={c.source} />
              <span
                aria-hidden="true"
                title="Read-only walkthrough -- actions disabled"
                className="ml-0.5 rounded px-1 text-slate-300"
              >
                &times;
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-2">
        <div
          className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
          title="Read-only walkthrough -- actions disabled"
        >
          <span>Add a {group.label.toLowerCase()} tag...</span>
          <span aria-hidden="true" className="text-slate-400">
            &#9662;
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          {closedCount} built-in {group.label.toLowerCase()} tag
          {closedCount === 1 ? '' : 's'} available, plus your own custom
          classifiers in this group.
        </p>
      </div>
    </div>
  );
}

const PRINCIPLES = [
  {
    title: 'A composition of the closed set, not new vocabulary',
    body:
      'A pattern introduces no new tags -- it names a combination of tags that already exist: the architect-owned closed-set L3 vocabulary, plus any custom classifiers your organization has added. You are labeling "this cluster of signals, together, is a thing my team cares about." Because patterns only compose existing tags, they are cheap to create and cheap to retire -- no inference cost, no calibration period, unlike a custom classifier.',
  },
  {
    title: 'Subset matching: a checklist over the envelope',
    body:
      'A pattern matches an evaluation when every tag it names is present in that evaluation\'s classification. The evaluation can carry more tags than the pattern lists -- that is fine; the pattern is a checklist, not an exact match. Groups you leave empty are wildcards. Subset is the default and the only mode here because it is the one a customer can predict and debug: "it fired because all five of my tags were present." Weighted matching is a later, opt-in phase.',
  },
  {
    title: 'Two tag sources, one composition shape',
    body:
      'Each component carries a source badge -- Built-in for the closed-set vocabulary, Custom for your own classifiers. The composer offers them in separate groups in each picker, but the runtime treats them identically once composed. A custom tag is only eligible here once it has reached shadow or live status, so an unproven draft cannot quietly become a load-bearing part of a matching rule.',
  },
  {
    title: 'An overlay on the base verdict, quarantined to you',
    body:
      'A pattern match is additive: it appears alongside SafeEval\'s agnostic L1 / L2 / L3 envelope, never instead of it. The base classification is always present; your pattern is a label your team layers on top. And patterns are organization-scoped -- yours are invisible to every other customer, enforced at the query layer and again by row-level security.',
  },
  {
    title: 'Validated before it ever runs',
    body:
      'The name shape and the "at least one component" rule you see in the composer are the same checks the database enforces -- a pattern with no components would match every evaluation, so it is rejected. Uniqueness is enforced per organization. The same lockstep discipline that anchors the closed-set tag vocabulary to the documented ontology keeps the composer\'s pickers honest against what the engine actually emits.',
  },
];

export default function DemoPatternWalkthroughPage() {
  return (
    <main className="min-h-screen bg-tool text-slate-800">
      <Nav current="/demo/patterns" />
      <div className="mx-auto w-full max-w-2xl px-6 py-12">
        <WalkthroughBanner surface="pattern" />
        <Breadcrumb rootLabel="Patterns" rootHref="/demo/patterns" />

        <h1 className="text-2xl font-semibold text-slate-900">New pattern</h1>
        <p className="mt-1 mb-8 max-w-xl text-sm text-slate-600">
          Compose a named combination of L3 tags. The pattern matches an
          evaluation when every tag you name is present in its classification --
          a checklist over SafeEval&apos;s base envelope. It overlays the base
          classification; it never replaces it.
        </p>

        <div className="space-y-8 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <Field
            label="Pattern name"
            help="A friendly label, 1-80 characters: letters, digits, spaces, underscores, or hyphens, starting with a letter or digit."
          >
            <ReadOnlyInput value={EXAMPLE.name} />
          </Field>

          <Field
            label="Typology"
            help="The fraud typology this pattern composes (free-form for now; becomes a closed-set picker in a later phase)."
          >
            <ReadOnlyInput value={EXAMPLE.typology} mono />
          </Field>

          {/* Match mode -- read-only in the real composer too (Subset only). */}
          <div>
            <span className="block text-sm font-medium text-slate-800">Match mode</span>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="inline-flex items-center rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-sm font-medium text-slate-700">
                Subset
              </span>
              <span className="text-xs text-slate-500">
                Matches when every component you name is present. Weighted
                matching arrives in a later phase.
              </span>
            </div>
          </div>

          {/* Components composer -- the centerpiece. */}
          <fieldset>
            <span className="block text-sm font-medium text-slate-800">Components</span>
            <p className="mt-0.5 mb-1 text-xs text-slate-500">
              Pick the tags that must all be present for this pattern to match.
              Pick from any of the six L3 groups; groups you leave empty are
              wildcards.
            </p>
            <div className="mt-3 space-y-5">
              {GROUPS.map((group) => (
                <GroupComposer key={group.value} group={group} />
              ))}
            </div>
          </fieldset>

          <ReadOnlySubmit
            label="Create pattern"
            note={`${COMPONENT_COUNT} components selected. Lands as active.`}
          />
        </div>

        <RationaleSection
          kicker="How it is designed"
          heading="Label a combination without rebuilding the engine"
          lede="The pattern composer lets a customer name the signal clusters their own policy already enumerates, using the vocabulary the base engine emits. Five design choices carry that."
          principles={PRINCIPLES}
        />

        <WalkthroughCrossLinks
          otherHref="/demo/classifiers"
          otherLabel="See the classifier definition flow"
          otherBlurb="Add a custom tag to a closed-set group."
        />
      </div>
      <Footer />
    </main>
  );
}
