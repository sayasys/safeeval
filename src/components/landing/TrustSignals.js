// Number-led proof strip (Stripe/Anthropic style): each item leads with the
// strong fact, supporting line underneath. No card chrome -- this should read
// as one confident proof line, not four chips. Cool palette only.
const SIGNALS = [
  // STEVEN: dropped the test-count claim here (was a raw count -- eleven-hundred
  // plus, earlier nine-oh-eight) per your call 2026-06-01 -- consistent with
  // softening exact counts on
  // /case-study (8fa56e3). Landing strip still needs substance for a skimming
  // T&S panel, so the stat slot now carries a verb ('Verified') and the label
  // says *what* the suite checks rather than how many tests there are.
  {
    value: 'Verified',
    sub: 'Classifier behavior, API contracts, and policy lockstep, checked on every commit',
  },
  {
    value: 'Zero',
    sub: 'PII retained from evaluations',
  },
  {
    value: 'Traceable',
    sub: 'Every classification carries the rule that fired',
  },
  {
    value: 'Stable',
    sub: "Categories don't drift across releases",
  },
];

export default function TrustSignals() {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-3xl mb-12">
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900">
            Credible to people who do this work
          </h2>
          <p className="mt-4 text-lg text-slate-700 leading-relaxed">
            Real claims only. Everything below is enforced in CI or in the
            commit history.
          </p>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-10">
          {SIGNALS.map(signal => (
            <div key={signal.sub}>
              <dt className="text-4xl md:text-5xl font-semibold tracking-tight text-brand-blue leading-tight">
                {signal.value}
              </dt>
              <dd className="mt-3 text-sm text-slate-600 leading-relaxed">
                {signal.sub}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
