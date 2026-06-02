import Link from 'next/link';

// "Inside the case-management product" -- annotated screenshots of the gated
// case-management surface (visual-demos memo, Option D, Part 2). The orchestrator
// can't sign into the gated app to capture screenshots, so this ships the section
// structure and caption copy with placeholder image slots; Steven drops the real
// PNGs into public/case-study-shots/ later. Until then the <img> alt text
// renders, which is the intended graceful state.
//
// Lives on /demo (below the three demo cards): /demo is "ways to see the product
// without signing up", and these screenshots are the gated product itself, so the
// section anchors the bottom of that page. It carries its own heading + lede,
// which double as the bridge from the open demos above into the gated surface.
//
// Voice: declarative, first-person, T&S-leader framing. Section sits on bg-white
// against the page's bg-tool, reading as a distinct "here's what's inside" panel.
//
// STEVEN: the image src paths still point at /case-study-shots/*.png even though
// this component now lives under src/components/demo/. The public asset dir was
// NOT renamed -- that's a separate disclosure-policy adjudication. Future cleanup:
// decide whether to rename public/case-study-shots/ -> public/demo-shots/ (and
// update the four src paths below) once you settle the real screenshots.

const SHOTS = [
  {
    src: '/case-study-shots/cases.png',
    alt: 'The SafeEval case queue, clustered by typology and severity.',
    title: 'The queue is organized by what to decide, not when it arrived',
    caption:
      'The reviewer queue clusters by typology and severity, not by arrival time. Each case opens to a detail view with the engine\'s verdict, the policy spec it was evaluated against, and the four resolution verbs -- agreed, disagree, escalated, dismissed -- that close the case. A reviewer sees what they need to decide, not the engine internals. The point is throughput on the cases that matter, not a chronological inbox.',
  },
  {
    src: '/case-study-shots/decisions.png',
    alt: 'The append-only decisions ledger showing closed-case events.',
    title: 'Every decision is on the record, and the record is immutable',
    caption:
      'Every closed case writes an append-only event into the ledger. That ledger is three things at once: the audit trail compliance reads from, the calibration corpus for training new reviewers, and the source for close-the-loop metrics. Once a case resolves, the disposition is immutable -- a reviewer who disagrees with the engine never overwrites its verdict; both are kept side by side. Nothing about a decision changes invisibly after the fact.',
  },
  {
    src: '/case-study-shots/reviewer.png',
    alt: 'The case detail view a reviewer uses to reach a disposition.',
    title: 'A new reviewer reaches the decision in under 90 seconds',
    caption:
      'The detail view is built so a new reviewer hits the disposition decision fast: a hero card with the verdict and severity, a payload preview with sensitive fields redacted, the policy citation linked to the spec, and the four-verb resolve panel anchored to the bottom of the viewport. Nothing else competes for attention. The design target is a confident call in under 90 seconds, because reviewer time is the scarcest thing in the loop.',
  },
  {
    src: '/case-study-shots/dashboard.png',
    alt: 'The case-management dashboard with queue, disposition mix, and time KPIs.',
    title: 'The dashboard answers a T&S lead\'s three questions on first load',
    caption:
      'The dashboard answers three questions on first load: what\'s in the queue right now, what the disposition mix looks like this week, and where reviewers are spending their time. T&S leads scan the KPIs, not the case list -- the list is where reviewers work, the dashboard is where the lead decides whether the team is keeping up. Trends are the point, so the week-over-week movement is what reads first.',
  },
];

export default function InsideTheProduct() {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-5xl mx-auto px-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Behind sign-up
        </p>
        <h2 className="mt-3 text-3xl md:text-4xl font-semibold tracking-tight text-slate-900">
          Inside the case-management product
        </h2>
        <p className="mt-6 text-lg text-slate-700 leading-relaxed">
          The three demos above are open to anyone. This is what the full product
          looks like behind sign-up &mdash; the case-management tool a Trust &amp;
          Safety team actually works in. Four views, each built to support one
          decision a reviewer or a lead has to make.
        </p>

        <div className="mt-12 space-y-12">
          {SHOTS.map((shot) => (
            <Shot key={shot.src} {...shot} />
          ))}
        </div>

        {/* Optional fifth subsection -- link out to the live read-only walkthrough. */}
        <div className="mt-12 rounded-3xl bg-tool p-8 md:p-10 border border-slate-200">
          <h3 className="text-2xl font-semibold text-slate-900 tracking-tight">
            Try it: a read-only walkthrough
          </h3>
          <p className="mt-3 text-base text-slate-700 leading-relaxed">
            The screenshots above are the gated product. The same case-management
            surface, seeded with the eight cases from this writeup, is open to
            click through &mdash; no sign-up, read-only.
          </p>
          <Link
            href="/demo/cases"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-brand-blue px-6 py-3 text-base font-medium text-white hover:bg-brand-blue/90 transition-colors"
          >
            Open the read-only demo
          </Link>
        </div>
      </div>
    </section>
  );
}

function Shot({ src, alt, title, caption }) {
  return (
    <div className="md:flex md:items-start md:gap-8">
      <div className="md:w-1/2 md:flex-shrink-0">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-tool shadow-card">
          {/* Plain <img> on purpose: when the screenshot file is missing the alt
              text renders cleanly, no broken-image styling. Steven replaces these
              with real captures (see brief). */}
          <img src={src} alt={alt} className="w-full" />
        </div>
      </div>
      <div className="mt-4 md:mt-0 flex-1">
        <h3 className="text-2xl font-semibold text-slate-900 tracking-tight">
          {title}
        </h3>
        <p className="mt-3 text-base text-slate-700 leading-relaxed">{caption}</p>
      </div>
    </div>
  );
}
