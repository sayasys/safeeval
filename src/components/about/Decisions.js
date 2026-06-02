import Link from 'next/link';

// "Decisions" sub-tab content for /about. Lifted verbatim from the former
// standalone /decisions page (the Nav/Footer/main chrome now live in the
// route). The page used to be reachable at /decisions; that path now
// 308-redirects here. The #anchor deep-links below are preserved.

// Section anchors -- shared by the headings (scroll targets), the in-column
// table of contents at the top, and the sticky TOC in the right margin. Keep
// the ids and labels in lockstep. These anchors are stable deep-link targets
// (e.g. #closed-set-discipline is referenced from the hiring-panel memo) -- do
// not rename them without updating anything that links here.
const SECTIONS = [
  { id: 'closed-set-discipline', label: 'Closed-set discipline' },
  { id: 'four-verb-resolution', label: 'Four-verb case resolution' },
  { id: 'reading-2-append', label: 'Reviewer disagreement appends' },
  { id: 'disclosure-split', label: 'Public portfolio, private SaaS' },
  { id: 'osint-no-auto-merge', label: 'Signals never auto-merge' },
  { id: 'four-case-types-one-table', label: 'Four case types, one table' },
  { id: 'sla-non-blocking-breach', label: 'Non-blocking SLA breach' },
  { id: 'pii-zero-storage', label: 'PII zero-storage guarantee' },
  { id: 'fail-closed-middleware', label: 'Fail-closed vs fail-open' },
  { id: 'unified-case-schema', label: 'One case-mgmt schema' },
  { id: 'token-discipline-cache-versioning', label: 'Versioned cache keys' },
  { id: 'engine-sync-allowlist', label: 'Allowlist, not deny-list' },
];

export default function Decisions() {
  return (
    /* Portfolio-essay layout: a single reading column (~720px), matching
       /about and the other /about sub-tabs. The sticky TOC floats in the
       right margin on wide screens and is hidden everywhere narrower. */
    <div className="relative mx-auto max-w-[720px] px-6 py-20 md:py-28">
      {/* Sticky table of contents -- absolutely pinned to the right of the
          centered column so the column itself stays optically centered.
          Hidden below xl. Mirrors /about. */}
      <aside className="hidden xl:block absolute left-full top-0 ml-12 h-full">
        <nav className="sticky top-28 w-48 text-sm" aria-label="On this page">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            The twelve
          </p>
          <ol className="mt-4 space-y-2">
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="flex gap-2 text-slate-500 hover:text-slate-900 transition-colors"
                >
                  <span className="tabular-nums text-slate-400">{i + 1}.</span>
                  <span>{s.label}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </aside>

      <article>
        {/* ---- Hero / opener --------------------------------------- */}
        <header className="scroll-mt-32">
          <div className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Decisions
          </div>

          <h1 className="mt-6 text-4xl md:text-5xl font-semibold tracking-tight text-slate-900 leading-[1.1]">
            The twelve I&apos;d most want you to read
          </h1>

          {/* STEVEN: edit if the framing here misrepresents your actual
              thinking. This opener assumes a hiring-panel reader skimming the
              decision log rather than the longform case study. */}
          <p className="mt-8 text-xl text-slate-700 leading-relaxed">
            These are the twelve decisions I&apos;d most want someone reviewing
            my work to read. Each one is a place where I picked an explicit
            position and rejected an alternative. The{' '}
            <Link
              href="/case-study"
              className="text-brand-blue underline underline-offset-4 hover:text-brand-blue/80"
            >
              case study
            </Link>{' '}
            has the longform; here you can scan.
          </p>
        </header>

        {/* ---- In-column table of contents ------------------------- */}
        {/* A numbered, clickable index for quick navigation -- visible at
            every width, unlike the sticky right-margin TOC (xl-only). */}
        <nav
          className="mt-12 rounded-2xl bg-white p-6 md:p-7 shadow-card border border-slate-200"
          aria-label="The twelve decisions"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Jump to a decision
          </p>
          <ol className="mt-4 space-y-2.5 text-base">
            {SECTIONS.map((s, i) => (
              <li key={s.id} className="flex gap-3">
                <span className="w-5 shrink-0 tabular-nums text-right font-semibold text-slate-400">
                  {i + 1}
                </span>
                <a
                  href={`#${s.id}`}
                  className="text-brand-blue underline underline-offset-4 hover:text-brand-blue/80"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* ---- The twelve adjudications ---------------------------- */}
        <div className="mt-16 space-y-10">
          {/* STEVEN: each Decision below states (a) what I decided, (b) what I
              rejected and why, (c) the hiring signal. Edit any rationale where
              the framing misrepresents your actual thinking -- the structure
              is meant to be honest working notes, not marketing. */}

          <Decision
            n={1}
            id="closed-set-discipline"
            title="Every classifier output is a closed enum"
          >
            Every verdict the engine produces is drawn from a closed,
            enumerated set, and <code>npm run check-lockstep</code> fails CI if
            the policy docs and the engine ever disagree about what those
            categories are. I rejected open-ended free-text categories: a label
            space you can&apos;t enumerate is a label space you can&apos;t
            govern, because you can only hold a system accountable to the
            categories it committed to in advance. This is the single most
            distinctive architectural decision in the whole system, and
            it&apos;s the kind of thing a Trust &amp; Safety policy reviewer
            notices immediately &mdash; it tells them the taxonomy is load-
            bearing, not decorative.
          </Decision>

          <Decision
            n={2}
            id="four-verb-resolution"
            title="A four-verb resolution model for cases"
          >
            Case management resolves on a closed set of four case-resolution
            verbs &mdash; <code>agreed</code>, <code>disagree</code>,{' '}
            <code>escalated</code>, <code>dismissed</code> &mdash; distinct
            from the engine&apos;s four disposition verbs (<code>allow</code>,{' '}
            <code>safe_completion</code>, <code>human_review</code>,{' '}
            <code>block</code>). I collapsed the redundant per-type closed
            sets I&apos;d started with into this one shared vocabulary, and kept{' '}
            <code>dismissed</code> as an intentional escape hatch: tight, and
            audited every time it&apos;s used. I rejected separate verb sets per
            case type, which looked more expressive but mostly multiplied
            surface area without adding real distinctions. The judgment on
            display here is about what <em>not</em> to differentiate &mdash;
            the kind of thing a moderation-infra engineer notices, because
            they&apos;ve maintained the version that had a different verb set
            for every queue.
          </Decision>

          <Decision
            n={3}
            id="reading-2-append"
            title="Reviewer disagreement appends, never overwrites"
          >
            When a reviewer disagrees with the engine&apos;s verdict, both
            verdicts are preserved in the audit trail &mdash; the engine&apos;s
            output is never overwritten. I call this Reading 2 APPEND, and I
            rejected the simpler Reading 1 OVERWRITE, which would have lost the
            engine&apos;s original reasoning permanently the moment a human
            touched the case. In safety work the trail of who-decided-what is
            often worth more than the final answer, and you can&apos;t undo
            destroying it to look tidy. This comes from actually operating
            T&amp;S pipelines rather than reading about them, and that&apos;s
            exactly the experience a reviewer is trying to detect.
          </Decision>

          <Decision
            n={4}
            id="disclosure-split"
            title="A public portfolio cut, a private SaaS"
          >
            The project is split across a public portfolio repo and a private
            source-of-truth repo &mdash; Option A from the disclosure-policy
            memo. The public side carries the engine, the policy framework, and
            the case study; the private side carries the SaaS-defensible
            surfaces (case management, custom classifiers, OSINT). I rejected
            both extremes: all-public loses any path to commercialization, and
            all-private leaves a hiring panel with nothing to read the
            engineering rigor in. Holding both at once &mdash; transparency for
            the reviewer, defensibility for the product &mdash; is IP and
            commercial judgment, and it&apos;s the kind of thing a hiring
            manager weighing a founder-shaped candidate notices.
          </Decision>

          <Decision
            n={5}
            id="osint-no-auto-merge"
            title="OSINT signals never auto-merge into cases"
          >
            A flagged OSINT signal does not open a case on its own. By default
            it stays in the <Link
              href="/intelligence"
              className="text-brand-blue underline underline-offset-4 hover:text-brand-blue/80"
            >
              intelligence
            </Link>{' '}
            feed until an analyst explicitly promotes it. I rejected
            auto-creating a case for every flagged signal, which sounds
            efficient until you watch it bury the human-judgment step under
            alert fatigue and a queue nobody trusts. Keeping promotion manual
            respects the analyst&apos;s triage as the real decision point. This
            is analyst-workflow thinking, and most T&amp;S systems get it
            wrong &mdash; an experienced reviewer notices the restraint
            precisely because they&apos;ve drowned in the auto-created version.
          </Decision>

          <Decision
            n={6}
            id="four-case-types-one-table"
            title="Four case types, one unified table"
          >
            There are exactly four case types &mdash;{' '}
            <code>prompt_evaluation</code>, <code>conversation</code>,{' '}
            <code>media</code>, <code>osint_signal</code> &mdash; and they all
            live in one cases table, with handling varied by type. It&apos;s the
            Salesforce Record Types pattern: one object, behavior that branches
            on a type field. I rejected per-type tables, which would have
            roughly quadrupled the schema and the API surface for distinctions
            that are mostly about presentation, not storage. Knowing when the
            Record Types pattern is the right call &mdash; and when it
            isn&apos;t &mdash; is the kind of thing an engineer who&apos;s
            built on Salesforce-shaped data models notices right away.
          </Decision>

          <Decision
            n={7}
            id="sla-non-blocking-breach"
            title="P0-P3 SLAs with a non-blocking breach signal"
          >
            Cases carry four priority tiers, and the SLA is computed at open
            time by a trigger. A breach shows up as a red pill in the UI but
            does <em>not</em> auto-escalate under 2&times; SLA &mdash; it&apos;s
            flagged, not actioned. I rejected auto-escalation on first breach,
            which generates noise and quietly removes the human from triage.
            The breach signal is there to inform the analyst&apos;s judgment,
            not to substitute for it. Choosing to surface rather than automate
            respects analyst judgment over automation, and that&apos;s a
            distinction a moderation-operations lead notices &mdash; they know
            what an over-eager escalation rule does to a queue.
          </Decision>

          <Decision
            n={8}
            id="pii-zero-storage"
            title="A PII zero-storage guarantee"
          >
            Full prompt content and reviewer comments are hashed and truncated,
            never stored at rest. The M5 KMS encryption columns were dropped
            precisely because there&apos;s no plaintext to encrypt &mdash; we
            don&apos;t store the data they&apos;d protect. I rejected
            encrypt-at-rest, which quietly assumes you <em>should</em> be
            storing the sensitive content in the first place; the stronger
            guarantee is to never hold it. Privacy-first thinking that shows up
            in the schema &mdash; in what the tables physically cannot contain
            &mdash; rather than only in a compliance document is the kind of
            thing a privacy or T&amp;S engineer notices, because it&apos;s much
            harder to fake.
          </Decision>

          <Decision
            n={9}
            id="fail-closed-middleware"
            title="Fail-closed /app, fail-open /evaluator"
          >
            The two route families fail in opposite directions on purpose.
            Middleware bounces <code>/app/*</code> to <code>/signup</code> when
            there&apos;s no session &mdash; fail closed, because that&apos;s the
            authenticated workflow. The <code>/evaluator</code> layout instead
            falls back to public chrome &mdash; fail open, because an anonymous
            visitor must still be able to see the demo. I rejected a uniform
            fail-mode, which would have either locked visitors out of the
            portfolio or degraded the signed-in experience. One route serving
            both an authenticated workflow and a public marketing surface
            demands exactly this nuance, and it&apos;s the kind of thing a
            moderation-infra engineer notices in the middleware.
          </Decision>

          <Decision
            n={10}
            id="unified-case-schema"
            title="One case-mgmt schema, handling at the type layer"
          >
            The M17 <code>cases</code> table is a single table with a{' '}
            <code>case_type</code> enum and a <code>payload_ref</code> for the
            downstream lookup &mdash; the handling differences live at the type
            layer, not in the storage. I rejected four separate case tables. I
            restate this here, even though it rhymes with the four-case-type
            decision, because it&apos;s the load-bearing architectural choice
            under the entire case-management feature: get it wrong and every
            query, index, and API route pays for it. An engineer reviewing the
            data model notices whether the unification was a principled call or
            an accident &mdash; here it was the former, and the schema shows it.
          </Decision>

          <Decision
            n={11}
            id="token-discipline-cache-versioning"
            title="Versioned cache keys and token discipline"
          >
            Engine prompt caching is keyed on a versioned prompt fingerprint,
            not on the prompt text itself. I rejected caching by prompt text,
            which sounds equivalent until you realize it invalidates the entire
            cache on every iteration of the prompt &mdash; the cache would be
            cold exactly when you&apos;re iterating fastest. A versioned key
            lets the prompt evolve without throwing away cost savings on every
            edit. This is awareness of LLM-cost operations rather than
            LLM-cost ignorance, and it&apos;s the kind of thing an engineer
            who&apos;s actually run a model in production notices &mdash;
            because they&apos;ve paid the bill for getting it wrong.
          </Decision>

          <Decision
            n={12}
            id="engine-sync-allowlist"
            title="An allowlist, not a deny-list"
          >
            The private-to-public sync is governed by an explicit allowlist in{' '}
            <code>scripts/sync-to-public.sh</code> &mdash; nothing reaches the
            public repo unless it&apos;s named, and lockstep validators catch
            drift between the two. I rejected a deny-list, which silently leaks
            the moment someone adds a file nobody remembered to exclude. The
            allowlist fails safe: a new private file is private by default, and
            the cost of a mistake is something that <em>should</em> have been
            public staying private, not the reverse. Defaults-that-matter
            discipline is the kind of thing a security-minded reviewer notices,
            because it&apos;s the difference between a model that scales safely
            and one that leaks on the first busy week.
          </Decision>
        </div>

        {/* ---- How I record decisions ------------------------------ */}
        <section id="how-i-record" className="mt-20 scroll-mt-32 border-t border-slate-200 pt-12">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900">
            How I record decisions
          </h2>
          <p className="mt-6 text-lg text-slate-700 leading-relaxed">
            This page is a public summary, not the working record. The
            authoritative decision log lives in the repo: every non-obvious
            adjudication is written down under the &sect;9 decision-log
            convention in <code>policy-spec-v5.0.md</code>, with the
            alternatives I considered alongside the one I chose. A decision
            without its rejected alternatives isn&apos;t a decision I can
            revisit honestly six months later &mdash; so the rule is that the
            log captures both. What you&apos;re reading here is the twelve I
            pulled forward; the rest are in the spec.
          </p>
        </section>

        {/* ---- Footer links ---------------------------------------- */}
        <p className="mt-16 text-base text-slate-500">
          More on me at{' '}
          <Link
            href="/about"
            className="text-brand-blue underline underline-offset-4 hover:text-brand-blue/80"
          >
            /about
          </Link>
          . Reading order at{' '}
          <Link
            href="/about/for-reviewers"
            className="text-brand-blue underline underline-offset-4 hover:text-brand-blue/80"
          >
            /about/for-reviewers
          </Link>
          .
        </p>
      </article>
    </div>
  );
}

// One adjudication. `n` is the display number, `id` the stable anchor, `title`
// the short heading (5-8 words). The body is the ~80-120 word rationale:
// what I decided, what I rejected and why, and the hiring signal it carries.
function Decision({ n, id, title, children }) {
  return (
    <section id={id} className="scroll-mt-32">
      <div className="flex items-baseline gap-4">
        <span className="shrink-0 text-2xl md:text-3xl font-semibold tabular-nums text-slate-300">
          {String(n).padStart(2, '0')}
        </span>
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900">
          {title}
        </h2>
      </div>
      <p className="mt-4 text-lg text-slate-700 leading-relaxed [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em] [&_code]:text-slate-700">
        {children}
      </p>
    </section>
  );
}
