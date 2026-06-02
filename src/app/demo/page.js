// PUBLIC demo hub -- the landing page for everything a visitor can try without
// signing up: the live evaluator, the threat-intelligence pipeline, and the
// read-only case-management walkthrough. Surfaced in the top nav as "Demo".
//
// This is a nav grouping, NOT a route move: the showcased surfaces still live at
// their own URLs (/evaluator, /intelligence, /demo/cases). The hub just gathers
// links to them, so every existing "Try the evaluator" CTA keeps working.
//
// Static by construction: no auth, no DB, no cookies()/headers(). force-static
// makes the prerender contract explicit.
//
// PUBLIC surface -- src/app/demo is in scripts/sync-to-public.sh PUBLIC_PATHS.
// Self-contained: imports only next/link + the shared landing Nav/Footer, so the
// public standalone build stays clean.

import Link from 'next/link';
import Nav from '../../components/landing/Nav';
import Footer from '../../components/landing/Footer';
import InsideTheProduct from '../../components/demo/InsideTheProduct';

export const dynamic = 'force-static';

export const metadata = {
  title: 'Demo -- SafeEval',
  description:
    'Try SafeEval without signing up: the live evaluator, the threat-intelligence pipeline, and a read-only walkthrough of the case-management surface.',
};

// Eyebrow tags honestly distinguish the live, interactive surfaces from the
// read-only walkthrough (the case queue is seeded fixtures with actions
// disabled -- see /demo/cases DemoBanner).
const DEMOS = [
  {
    href: '/evaluator',
    eyebrow: 'Live',
    title: 'Evaluator',
    body:
      'Paste a prompt, conversation, or media file and see how SafeEval classifies it against the same fraud-and-scams policy a reviewer would apply -- with the reasoning behind every verdict.',
    cta: 'Open the evaluator',
  },
  {
    href: '/intelligence',
    eyebrow: 'Live',
    title: 'Threat intelligence',
    body:
      'SafeEval monitors public fraud-and-scams reporting and extracts tactics, techniques, and procedures into the closed-set vocabulary the policy framework uses -- never identities or victim data.',
    cta: 'View intelligence',
  },
  {
    href: '/demo/cases',
    eyebrow: 'Read-only',
    title: 'Case management',
    body:
      'Walk the reviewer queue: the eight case-study cases rendered with the same chrome as the gated app -- triage, disposition, and the append-only audit trail, read-only.',
    cta: 'Open the walkthrough',
  },
];

export default function DemoHubPage() {
  return (
    <main className="min-h-screen bg-tool text-slate-800">
      <Nav current="/demo" />
      <div className="mx-auto w-full max-w-5xl px-6 py-16 md:py-24">
        <header className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Demo
          </p>
          <h1 className="mt-3 text-4xl md:text-5xl font-semibold tracking-tight text-slate-900 leading-[1.1]">
            Try SafeEval without signing up
          </h1>
          <p className="mt-5 text-lg text-slate-700 leading-relaxed">
            Three parts of the product are open to walk through right here. The
            evaluator and the intelligence pipeline run live; the
            case-management queue is a read-only walkthrough of the gated
            reviewer surface.{' '}
            <Link
              href="/signup"
              className="text-brand-blue underline underline-offset-4 hover:text-brand-blue/80"
            >
              Sign up
            </Link>{' '}
            to run the full product against your own cases.
          </p>
        </header>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {DEMOS.map((d) => (
            <Link
              key={d.href}
              href={d.href}
              className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-lift"
            >
              <span className="inline-flex w-fit items-center rounded-full bg-brand-blue/10 px-2.5 py-0.5 text-xs font-semibold text-brand-blue">
                {d.eyebrow}
              </span>
              <h2 className="mt-4 text-xl font-semibold tracking-tight text-slate-900">
                {d.title}
              </h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                {d.body}
              </p>
              <span className="mt-5 inline-flex items-center text-sm font-medium text-brand-blue">
                {d.cta}
                <span
                  aria-hidden="true"
                  className="ml-1 transition-transform group-hover:translate-x-0.5"
                >
                  &rarr;
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* The screenshots of the gated case-management product. Full-bleed bg-white
          panel below the open-demo cards; it carries its own "Inside the
          case-management product" heading + lede, which bridge the two halves of
          the page. Moved here from /case-study (it's the same intent: a way to
          see the product without signing up). */}
      <InsideTheProduct />

      <Footer />
    </main>
  );
}
