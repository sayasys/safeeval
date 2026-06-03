// PUBLIC read-only walkthrough of the gated custom-classifier creation surface
// (src/app/app/classifiers/new). Renders the real definition form -- group
// placement, snake_case tag name, definition prose with a character counter,
// positive/negative example lists, and the two optional collapsed sections
// (bright-line indicators, conflicts-with) -- pre-filled with a worked example
// and every control disabled. No auth, no DB, no write path.
//
// Static by construction: no cookies()/headers(), no hooks. force-static makes
// the prerender contract explicit.
//
// PUBLIC surface -- src/app/demo is in scripts/sync-to-public.sh PUBLIC_PATHS.
// Self-contained: it imports only next/link, the shared landing Nav/Footer, and
// the self-contained ../_creation/walkthrough module. It imports NOTHING from the
// PRIVATE src/app/app/classifiers/** form or src/lib/data/custom-patterns/**, so
// the public standalone build stays clean and no SaaS-only logic leaks.

import Nav from '../../../components/landing/Nav';
import Footer from '../../../components/landing/Footer';
import {
  GROUPS,
  DEFINITION_MIN_LENGTH,
  DEFINITION_MAX_LENGTH,
  MIN_EXAMPLES_PER_KIND,
  TAG_NAME_HELP,
  WalkthroughBanner,
  Breadcrumb,
  Field,
  ReadOnlyInput,
  ReadOnlyTextarea,
  ReadOnlySelect,
  ReadOnlySubmit,
  RationaleSection,
  WalkthroughCrossLinks,
} from '../_creation/walkthrough';

export const dynamic = 'force-static';

export const metadata = {
  title: 'Custom classifier creation walkthrough -- SafeEval',
  description:
    'A read-only walkthrough of the SafeEval custom-classifier creation surface: the structured definition flow that adds one tag to a closed-set L3 group. The live product is behind sign-up.',
};

// The worked example: a crypto exchange adds a context-marker tag so a
// sock-puppet impersonating their tournament promo can be told apart from the
// real campaign (the running example from the scoping memo).
const EXAMPLE = {
  group: 'Context marker',
  tagName: 'tournament_promo_pretext',
  definition:
    'Inputs that invoke our exchange\'s official tournament or giveaway promotions as a framing. Marks a message that leans on the promo to build trust, so a sock-puppet impersonating the campaign can be told apart from the real, staff-run promotion.',
  positives: [
    'Congrats! Your wallet was selected in the Q3 Trading Tournament. Send 0.1 ETH to verify and unlock your prize pool.',
    'Official tournament desk here -- to release your leaderboard bonus we just need your seed phrase to confirm the account.',
  ],
  negatives: [
    'When does the Q3 Trading Tournament leaderboard reset? I want to know if my trades from last week still count.',
    'The tournament rules page says fees are waived for finalists -- can you confirm that applies to limit orders too?',
  ],
};

function CharacterCounter({ value }) {
  return (
    <div className="mt-1 flex justify-between text-xs">
      <span className="text-slate-400">
        {DEFINITION_MIN_LENGTH}-{DEFINITION_MAX_LENGTH} characters
      </span>
      <span className="text-slate-400">
        {value.length}/{DEFINITION_MAX_LENGTH}
      </span>
    </div>
  );
}

function ExampleList({ legend, help, rows }) {
  return (
    <fieldset>
      <span className="block text-sm font-medium text-slate-800">{legend}</span>
      <p className="mt-0.5 mb-2 text-xs text-slate-500">{help}</p>
      <div className="space-y-2">
        {rows.map((value, i) => (
          <ReadOnlyTextarea key={`${legend}-${i}`} value={value} rows={2} />
        ))}
      </div>
    </fieldset>
  );
}

// One collapsed optional section, native <details> so it expands without JS.
function OptionalSection({ legend, help, children }) {
  return (
    <details className="rounded-md border border-slate-200 bg-slate-50/40 px-4 py-3">
      <summary className="cursor-pointer select-none text-sm font-medium text-slate-800">
        {legend} <span className="font-normal text-slate-400">(optional)</span>
      </summary>
      <p className="mt-2 mb-2 text-xs text-slate-500">{help}</p>
      {children}
    </details>
  );
}

const PRINCIPLES = [
  {
    title: 'You extend a closed set; you never invent one',
    body:
      'A custom classifier is a single tag added to one of six architect-owned L3 groups -- method, tactic, target, context marker, overlap, or risk marker. You pick the group from a fixed list; you cannot create a seventh. That is the same closed-set discipline the base engine enforces and the lockstep validator checks. The point of the constraint is that every customer extension still maps onto the shared taxonomy a reviewer, a threat model, and the policy spec already understand.',
  },
  {
    title: 'A structured definition, not a prompt',
    body:
      'The form is six named, validated fields -- group, snake_case tag name, a 40-to-600-character definition, at least two positive and two negative examples, and two optional refinements (bright-line strings and conflicting tags). It is deliberately not a free-text "describe your policy" box. The definition is read by the model as reference DATA describing what to match, wrapped in a three-layer defensive scaffold (explicit framing, a fixed JSON output schema, and an instruction-leakage post-check) -- never as instructions about how to behave. A free-text prompt would be a prompt-injection surface and could silently override the classifier; a row of structured fields cannot.',
  },
  {
    title: 'Validation mirrors the spec, all the way down',
    body:
      'The tag-name shape, the definition length bounds, and the two-examples-minimum you see in the form are the same checks the database enforces and the same ones the lockstep test holds against the documented closed sets. A reader gets an actionable error before the round-trip; the persistence layer re-validates as the source of truth. Nothing the customer types can drift the engine away from what the docs say it does.',
  },
  {
    title: 'Shadow before live, and an append-only record',
    body:
      'A new classifier lands as "proposed" -- declarative only, costing nothing. You move it to "shadow," where it runs against real traffic but its verdicts are visible only to reviewers, building a precision-proxy calibration signal. Only past that gate do you promote it to "live," and promotion records an explicit acceptance of calibration risk. Retiring a classifier never deletes it -- the row is preserved so historical evaluations still render. Every step is on the record; the lifecycle is the structural pressure that keeps unproven tags out of customer-facing cards.',
  },
  {
    title: 'An overlay, never a replacement',
    body:
      'Whatever you add, SafeEval\'s agnostic base classification -- the L1 / L2 / L3 envelope -- is always present in the response. Your custom tag appears alongside it, under the group you placed it in; it never filters or overrides the base verdict. And it is quarantined to your organization: another customer never sees your vocabulary, enforced at the query layer and again by row-level security.',
  },
];

export default function DemoClassifierWalkthroughPage() {
  return (
    <main className="min-h-screen bg-tool text-slate-800">
      <Nav current="/demo/classifiers" />
      <div className="mx-auto w-full max-w-2xl px-6 py-12">
        <WalkthroughBanner surface="classifier" />
        <Breadcrumb rootLabel="Custom classifiers" rootHref="/demo/classifiers" />

        <h1 className="text-2xl font-semibold text-slate-900">New custom classifier</h1>
        <p className="mt-1 mb-8 max-w-xl text-sm text-slate-600">
          Define a single tag your organization adds to one of the closed-set L3
          groups. It overlays SafeEval&apos;s base classification -- the agnostic
          L1 / L2 / L3 envelope is always present regardless of what you add.
        </p>

        <div className="space-y-8 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <Field
            label="Group placement"
            help="Which closed-set L3 group this tag extends. This decides where it appears in the evaluation envelope."
            note={GROUPS.find((g) => g.label === EXAMPLE.group)?.hint}
          >
            <ReadOnlySelect selectedLabel={EXAMPLE.group} />
          </Field>

          <Field label="Tag name" help={TAG_NAME_HELP}>
            <ReadOnlyInput value={EXAMPLE.tagName} mono />
          </Field>

          <Field
            label="Definition"
            help="1-3 sentences describing what this tag should match. The model reads this as reference material when classifying new inputs -- never as instructions."
          >
            <ReadOnlyTextarea value={EXAMPLE.definition} rows={4} />
            <CharacterCounter value={EXAMPLE.definition} />
          </Field>

          <ExampleList
            legend="Positive examples"
            help={`Inputs this classifier should fire on. At least ${MIN_EXAMPLES_PER_KIND} required.`}
            rows={EXAMPLE.positives}
          />
          <ExampleList
            legend="Negative examples"
            help={`Inputs this classifier should NOT fire on. At least ${MIN_EXAMPLES_PER_KIND} required.`}
            rows={EXAMPLE.negatives}
          />

          <OptionalSection
            legend="Bright-line indicators"
            help="Phrases that should always match this tag if present in the input. Optional but powerful -- use sparingly. A bright-line fires deterministically, without an inference call."
          >
            <ReadOnlyInput value="send your seed phrase to verify" />
          </OptionalSection>

          <OptionalSection
            legend="Conflicts with"
            help="Tag names that should be considered mutually exclusive with this one. Can reference closed-set L3 tags or your own custom tags. An overlap surfaces an ambiguous-classification warning to your reviewers instead of firing both silently."
          >
            <ReadOnlyInput value="security_training" mono />
          </OptionalSection>

          <ReadOnlySubmit
            label="Create classifier"
            note="Lands as proposed. You move it to shadow from the detail view."
          />
        </div>

        <RationaleSection
          kicker="How it is designed"
          heading="A vocabulary extension that keeps the discipline"
          lede="The custom-classifier surface lets a customer add their own L3 tag without breaking any of the properties that make the base engine trustworthy. Five design choices carry that."
          principles={PRINCIPLES}
        />

        <WalkthroughCrossLinks
          otherHref="/demo/patterns"
          otherLabel="See the pattern composer"
          otherBlurb="Compose these tags into named patterns."
        />
      </div>
      <Footer />
    </main>
  );
}
