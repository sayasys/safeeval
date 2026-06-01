import Link from 'next/link';

// "For reviewers" sub-tab content for /about. Lifted verbatim from the former
// standalone /for-reviewers page (the Nav/Footer/main chrome now live in the
// route). The page used to be reachable at /for-reviewers; that path now
// 308-redirects here.

// Section anchors -- shared by the headings (scroll targets) and the sticky
// table of contents in the right margin. Keep the ids and labels in lockstep.
// The time-budget ids (5-min / 30-min / 1-hour) and #what-to-look-for are
// stable deep-link targets referenced from the hiring-panel memo -- do not
// rename them without updating the memo.
const SECTIONS = [
  { id: '5-min', label: 'If you have 5 minutes' },
  { id: '30-min', label: 'If you have 30 minutes' },
  { id: '1-hour', label: 'If you have an hour' },
  { id: 'what-to-look-for', label: 'What to look for' },
  { id: 'contact', label: 'Contact' },
];

export default function ForReviewers() {
  return (
    /* Portfolio-essay layout: a single reading column (~720px), matching
       /about. The sticky TOC floats in the right margin on wide screens and
       is hidden everywhere narrower. */
    <div className="relative mx-auto max-w-[720px] px-6 py-20 md:py-28">
      {/* Sticky table of contents -- absolutely pinned to the right of the
          centered column so the column itself stays optically centered. */}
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
        {/* ---- Hero / opener --------------------------------------- */}
        <header className="scroll-mt-32">
          <div className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            For reviewers
          </div>

          <h1 className="mt-6 text-4xl md:text-5xl font-semibold tracking-tight text-slate-900 leading-[1.1]">
            A reading order
          </h1>

          {/* STEVEN: this opener assumes a hiring-panel reader skimming on a
              schedule. Edit the framing if you're sending this to a different
              audience. */}
          <p className="mt-8 text-xl text-slate-700 leading-relaxed">
            You probably have a stack of these to get through, so I&apos;ve
            laid out three reading paths by how much time you can spare. Each
            one is self-contained &mdash; start wherever your budget lands and
            stop when it runs out. Below them is what I&apos;d be looking for
            if I were reviewing this, named plainly.
          </p>
        </header>

        {/* ---- 1. Five minutes ------------------------------------- */}
        <section id="5-min" className="mt-20 scroll-mt-32">
          <Budget time="5 minutes" gist="The thesis, one case, one verdict.">
            If you only do one thing, read the{' '}
            <Crumb href="/">landing page</Crumb> top to bottom &mdash;
            it states the &ldquo;policy as code&rdquo; thesis in about ninety
            seconds. Then open the <Crumb href="/case-study">case study</Crumb>{' '}
            and read just the first walked-through case to see the engine reach
            a verdict on a real example. Finally, run one input through the{' '}
            <Crumb href="/evaluator">evaluator</Crumb> yourself. That&apos;s
            the whole loop in miniature: a policy, the code that enforces it,
            and a case that tests it.
          </Budget>
        </section>

        {/* ---- 2. Thirty minutes ----------------------------------- */}
        <section id="30-min" className="mt-16 scroll-mt-32">
          <Budget
            time="30 minutes"
            gist="The full case study, the product, and the boundary cases."
          >
            Read the <Crumb href="/case-study">case study</Crumb> in full
            &mdash; eight real cases, what surfaced, and what I changed as a
            result. Then walk the <Crumb href="/product">product deep-dive</Crumb>{' '}
            for how the four-stage pipeline actually fits together. Come back
            to the <Crumb href="/evaluator">evaluator</Crumb> and run three to
            five inputs, deliberately including the boundary cases &mdash; the
            near-misses and the things that <em>look</em> like fraud but
            aren&apos;t. The edges are where a classifier earns or loses your
            trust, so that&apos;s where I&apos;d spend the minutes.
          </Budget>
        </section>

        {/* ---- 3. One hour ----------------------------------------- */}
        <section id="1-hour" className="mt-16 scroll-mt-32">
          <Budget
            time="an hour"
            gist="Everything above, plus the framework and the source."
          >
            Do everything in the 30-minute path, then go to the substrate. The{' '}
            <Crumb href="/product">policy framework</Crumb> documents the
            taxonomy the engine reasons against. The{' '}
            <Crumb
              href="https://github.com/sayasys/safeeval"
              external
            >
              GitHub README
            </Crumb>{' '}
            and the classification-engine source show the lockstep check and
            the closed label set in code, not prose. Close with{' '}
            <Crumb href="/about">about</Crumb> for why I built it solo and what
            I&apos;m optimizing for next. An hour gets you from thesis all the
            way down to the line of code that enforces it.
          </Budget>
        </section>

        {/* ---- 4. What to look for --------------------------------- */}
        <section id="what-to-look-for" className="mt-20 scroll-mt-32">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900">
            What to look for
          </h2>
          <p className="mt-6 text-lg text-slate-700 leading-relaxed">
            If you&apos;re evaluating this as a hiring signal rather than a
            product, here are the three things I&apos;d want you to notice
            &mdash; and exactly where each one shows up.
          </p>

          <div className="mt-8 space-y-6">
            <Signal title="Closed-set discipline">
              Every verdict the engine produces is drawn from a closed,
              enumerated set, and a lockstep check in CI fails the build if the
              policy docs and the engine ever disagree about what those
              categories are. Look at the GitHub Actions gate and the lockstep
              script: the rules can&apos;t silently drift from the code,
              because the test suite won&apos;t let them. I care about this
              because you can only hold a system accountable to categories it
              committed to in advance &mdash; an open-ended label space is
              impossible to govern.
            </Signal>
            <Signal title="Append-only audit trails">
              When a reviewer disagrees with the engine, the system appends the
              disagreement rather than overwriting the original verdict. You
              can see this most clearly in the case study&apos;s Reading 2,
              where a human override is recorded as an APPEND on top of the
              machine call, both preserved. I do it this way because in safety
              work the trail of who-decided-what is often more important than
              the final answer &mdash; and destroying that history to look
              tidy is a mistake you can&apos;t take back.
            </Signal>
            <Signal title="Disclosure-conscious by default">
              The project is split across a public portfolio cut and a private
              source-of-truth repo, with a one-way allowlist deciding what
              ships. The public GitHub repo is deliberately a strict subset:
              the SaaS-only case-management, custom-classifier, and OSINT logic
              never leaves the private side. Deciding what is safe to expose is
              itself a Trust &amp; Safety skill, and a system that leaks its
              internals by accident has already failed at the job I&apos;m
              asking you to consider me for.
            </Signal>
          </div>
        </section>

        {/* ---- 5. Contact / links ---------------------------------- */}
        <section id="contact" className="mt-20 scroll-mt-32 border-t border-slate-200 pt-12">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900">
            Contact
          </h2>
          {/* STEVEN: this is the direct-ask line. Keep it specific to the
              roles you actually want -- a vague ask reads as a weaker one. */}
          <p className="mt-6 text-lg text-slate-700 leading-relaxed">
            If this is the kind of thinking your team needs &mdash; Trust &amp;
            Safety policy or moderation infrastructure, where the people
            writing the rules and the people shipping the classifiers sit close
            together &mdash; I&apos;d genuinely like to talk. Email is the
            fastest way to reach me; I read it and I reply.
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

        {/* Placeholder ledger -- the markers above are on their own lines for
            trivial find-and-replace. STEVEN, before you call this done:
              {STEVEN_EMAIL}        -- contact email (same as /about)
              {STEVEN_LINKEDIN_URL} -- LinkedIn URL (same as /about)
            The page is fully functional with these in place; swap them when
            you have a minute. */}
      </article>
    </div>
  );
}

// A time-budget reading path. The `time` is rendered as the heading, `gist`
// as a one-line summary under it, and `children` is the prose telling the
// reviewer what to open and in what order.
function Budget({ time, gist, children }) {
  return (
    <div className="rounded-2xl bg-white p-6 md:p-8 shadow-card border border-slate-200">
      <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900">
        If you have {time}
      </h2>
      <p className="mt-2 text-sm font-medium uppercase tracking-wide text-brand-blue">
        {gist}
      </p>
      <p className="mt-5 text-lg text-slate-700 leading-relaxed">{children}</p>
    </div>
  );
}

// Inline link used inside the reading-path prose. Internal links use next/link;
// external (GitHub) links open in a new tab. Same brand-blue underline as the
// rest of the site's inline links.
function Crumb({ href, external, children }) {
  const className =
    'text-brand-blue underline underline-offset-4 hover:text-brand-blue/80';
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

function Signal({ title, children }) {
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
