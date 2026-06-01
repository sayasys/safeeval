import Link from 'next/link';

// "About me" sub-tab content for /about. Lifted verbatim from the former
// standalone /about page (the Nav/Footer/main chrome now live in the route).

// Section anchors -- shared by the headings (scroll targets) and the sticky
// table of contents in the right margin. Keep the ids and labels in lockstep.
const SECTIONS = [
  { id: 'opener', label: 'Opener' },
  { id: 'next', label: "What I'm optimizing for next" },
  { id: 'why', label: 'Why SafeEval' },
  { id: 'how', label: 'How I work' },
  { id: 'contact', label: 'Contact' },
];

export default function AboutMe() {
  return (
    /* Portfolio-essay layout: a single reading column (~720px), NOT a
       marketing layout. The sticky TOC floats in the right margin on wide
       screens and is hidden everywhere narrower. */
    <div className="relative mx-auto max-w-[720px] px-6 py-20 md:py-28">
      {/* Sticky table of contents -- absolutely pinned to the right of the
          centered column so the column itself stays optically centered.
          absolute+h-full gives the inner sticky element a tall enough
          containing block to track scroll. Hidden below xl. */}
      <aside className="hidden xl:block absolute left-full top-0 ml-12 h-full">
        <nav className="sticky top-28 w-48 text-sm" aria-label="On this page">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            On this page
          </p>
          <ul className="mt-4 space-y-2">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="text-slate-500 hover:text-slate-900 transition-colors"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <article>
        {/* ---- 1. Hero / opener ------------------------------------- */}
        <header id="opener" className="scroll-mt-32">
          <div className="flex items-center gap-5">
            {/* STEVEN: swap this initials circle for a real headshot.
                Drop an image in /public and replace the <div> with an
                <Image> (next/image), keeping the rounded-full + size. */}
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-lg font-semibold text-brand-blue"
              aria-hidden="true"
            >
              SS
            </div>
            <div className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              About
            </div>
          </div>

          <h1 className="mt-8 text-4xl md:text-5xl font-semibold tracking-tight text-slate-900 leading-[1.1]">
            Steven Sayasy
          </h1>

          {/* STEVEN: edit literal text below to match your actual situation.
              Current text is a defensible default. */}
          <p className="mt-8 text-xl text-slate-700 leading-relaxed">
            I&apos;m an Operations Program Manager, Risk Control / Platform
            Enforcement, who builds at the seam between Trust &amp; Safety
            policy and the engineering that has to enforce it. Drawing on over
            seven years in trust &amp; safety operations, I built SafeEval as a
            working portfolio piece, to show how I think about safety as an
            engineering <em>and</em> policy problem at the same time.
          </p>

          <p className="mt-6 text-lg text-slate-700 leading-relaxed">
            The short version: I wanted to know what a fraud safety system
            would look like if you took policy seriously as code &mdash; not
            as a post-hoc moderation layer bolted onto a model, but as the
            substrate the engine reasons against. SafeEval is my answer, built
            end to end and run against real cases.
          </p>
        </header>

        {/* ---- 2. What I'm optimizing for next ---------------------- */}
        <section id="next" className="mt-20 scroll-mt-32">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900">
            What I&apos;m optimizing for next
          </h2>

          {/* STEVEN: replace this section with your actual role-targeting
              framing. The current text is a defensible default that you can
              edit literally. Drop the {STEVEN_ROLE_TARGETING} marker and
              write the real thing. */}
          <p className="mt-6 text-lg text-slate-700 leading-relaxed">
            Trust &amp; safety operations, policy, abuse-investigator, and
            safety program manager roles at AI labs (Anthropic, OpenAI) and
            adjacent fintech (Ramp risk-control).
          </p>
          <p className="mt-6 text-lg text-slate-700 leading-relaxed">
            I&apos;m looking for a Trust &amp; Safety policy or moderation-infra
            role on a team that treats policy as a living system, not a static
            document &mdash; where the people writing the rules and the people
            shipping the classifiers are close enough to argue in the same
            room. &ldquo;Good&rdquo; to me looks like a tight loop: a policy
            decision, the code that enforces it, the cases that test it, and
            the reviewer feedback that revises it, all in one short cycle.
          </p>
          <p className="mt-6 text-lg text-slate-700 leading-relaxed">
            What I&apos;m optimizing <em>against</em> is just as deliberate.
            I&apos;d rather be one focused contributor on a small safety team
            than the founder of a thinly-staffed startup; I care more about
            the quality of the decisions a system makes than the breadth of
            its feature surface; and I&apos;d sooner ship a narrow thing that
            is honestly correct than a broad one that only looks like it
            works.
          </p>
        </section>

        {/* ---- 3. Why SafeEval, specifically ------------------------ */}
        <section id="why" className="mt-20 scroll-mt-32">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900">
            Why SafeEval, specifically
          </h2>
          <p className="mt-6 text-lg text-slate-700 leading-relaxed">
            The thesis is &ldquo;policy as code, not policy as comment.&rdquo;
            Most safety systems treat the written policy as documentation that
            lives next to the classifier and drifts away from it over time.
            SafeEval inverts that: the policy spec is the source of truth, and
            a lockstep check fails the build if the engine and the docs ever
            disagree about what the categories are. The rules can&apos;t rot
            quietly, because the test suite won&apos;t let them.
          </p>

          <Pullquote>
            I wanted the written policy and the running classifier to be unable
            to disagree without the build going red.
          </Pullquote>

          <p className="mt-6 text-lg text-slate-700 leading-relaxed">
            I chose fraud and scams on purpose. It&apos;s high-stakes and
            causes real harm; it has a well-known, reasonably stable taxonomy
            to write a policy against; and there are enough public corpora to
            test honestly instead of hand-waving at &ldquo;the model seems to
            get it.&rdquo; It&apos;s a domain where you can actually be wrong in
            measurable ways, which is exactly what I wanted to subject my own
            work to.
          </p>
          <p className="mt-6 text-lg text-slate-700 leading-relaxed">
            Building it solo was the point. I wanted to prove to myself that I
            could hold the whole stack &mdash; policy text, classification
            engine, case-management surface, audit trail, and the deployment
            that ships it &mdash; in one head and keep it coherent. If you want
            the depth, the{' '}
            <Link
              href="/case-study"
              className="text-brand-blue underline underline-offset-4 hover:text-brand-blue/80"
            >
              case study
            </Link>{' '}
            walks through eight real cases run through the system, what
            surfaced, and what I changed as a result.
          </p>
        </section>

        {/* ---- 4. How I work ---------------------------------------- */}
        <section id="how" className="mt-20 scroll-mt-32">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900">
            How I work
          </h2>
          <p className="mt-6 text-lg text-slate-700 leading-relaxed">
            I&apos;d rather show patterns from the build than list values. Four
            of them recur, and each one is a choice I made on purpose:
          </p>

          <div className="mt-8 space-y-6">
            <Pattern title="Closed-set discipline">
              Every classifier output is drawn from a closed, enumerated set
              that lockstep validates against the policy. I do this because an
              open-ended label space is impossible to govern &mdash; you can
              only hold a system accountable to categories you committed to in
              advance.
            </Pattern>
            <Pattern title="Append-only audit trails">
              When a reviewer disagrees with the engine, the system appends the
              disagreement rather than overwriting the original verdict. I do
              this because in safety work the trail of who-decided-what is
              often more important than the final answer, and destroying it to
              look tidy is a mistake you can&apos;t undo.
            </Pattern>
            <Pattern title="Disclosure-conscious by default">
              The project is split across a public portfolio cut and a private
              source-of-truth repo, with a one-way allowlist controlling what
              ships. I do this because deciding what is safe to expose is itself
              a T&amp;S skill, and a system that leaks its internals by accident
              has already failed at it.
            </Pattern>
            <Pattern title="Decision-log discipline">
              Every non-obvious adjudication is written down as a design memo
              with the alternatives considered, not just the outcome. I do this
              because a decision without its reasoning is impossible to revisit
              honestly &mdash; six months later you can&apos;t tell a principle
              from an accident.
            </Pattern>
          </div>
        </section>

        {/* ---- 5. Contact / links ----------------------------------- */}
        <section id="contact" className="mt-20 scroll-mt-32 border-t border-slate-200 pt-12">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900">
            Contact
          </h2>
          <p className="mt-6 text-lg text-slate-700 leading-relaxed">
            If you&apos;re hiring for Trust &amp; Safety policy or moderation
            infrastructure, the most direct way to reach me is email &mdash; I
            read it and I reply.
          </p>

          <dl className="mt-8 space-y-3 text-base">
            <ContactRow label="Email">
              <a
                href="mailto:sayasysteven@gmail.com"
                className="text-brand-blue underline underline-offset-4 hover:text-brand-blue/80"
              >
                sayasysteven@gmail.com
              </a>
            </ContactRow>
            <ContactRow label="LinkedIn">
              <a
                href="https://www.linkedin.com/in/steven-sayasy/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-blue underline underline-offset-4 hover:text-brand-blue/80"
              >
                linkedin.com/in/steven-sayasy
              </a>
            </ContactRow>
            <ContactRow label="GitHub">
              <a
                href="https://github.com/sayasys/safeeval"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-blue underline underline-offset-4 hover:text-brand-blue/80"
              >
                github.com/sayasys/safeeval
              </a>
            </ContactRow>
          </dl>
        </section>

        {/* Placeholder ledger -- the markers above are all on their own lines
            for trivial find-and-replace. STEVEN, before you call this done:
              {STEVEN_CURRENT_ROLE}      -- section 1, your role/status
              {STEVEN_YEARS_BUILDING_THIS} -- section 1, how long
              {STEVEN_ROLE_TARGETING}    -- section 2, opening framing paragraph
              {STEVEN_EMAIL}             -- section 5, contact email
              {STEVEN_LINKEDIN_URL}      -- section 5, LinkedIn URL
            The page is fully functional with these in place; swap them when
            you have a minute. */}
      </article>
    </div>
  );
}

function Pullquote({ children }) {
  return (
    <blockquote className="my-10 border-l-2 border-brand-blue pl-6 text-xl md:text-2xl font-medium text-slate-900 leading-snug">
      {children}
    </blockquote>
  );
}

function Pattern({ title, children }) {
  return (
    <div className="rounded-2xl bg-white p-6 md:p-7 shadow-card border border-slate-200 transition-shadow hover:shadow-lift">
      <h3 className="text-lg font-semibold tracking-tight text-slate-900">
        {title}
      </h3>
      <p className="mt-2 text-base text-slate-700 leading-relaxed">{children}</p>
    </div>
  );
}

function ContactRow({ label, children }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
      <dt className="w-24 shrink-0 text-sm font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </dt>
      <dd className="text-slate-700">{children}</dd>
    </div>
  );
}
