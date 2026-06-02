// PUBLIC read-only case-management walkthrough -- list view (visual-demos memo,
// Option D). The one real interactive surface a hiring panel can click through
// without signing up: the eight case-study cases, rendered with the same chrome
// as the gated /app/cases queue, but fully static and write-free.
//
// Static by construction: no cookies()/headers(), no auth, no DB. The case
// corpus is the hard-coded fixture array in ./fixtures. force-static makes the
// prerender contract explicit.
//
// PUBLIC surface -- src/app/demo is in scripts/sync-to-public.sh PUBLIC_PATHS.
// Deliberately self-contained: it imports NOTHING from the PRIVATE
// src/components/cases/** or src/lib/data/** so the public standalone build is
// clean and no SaaS-only logic leaks.

import Link from 'next/link';
import Nav from '../../../components/landing/Nav';
import Footer from '../../../components/landing/Footer';
import { DEMO_CASES } from './fixtures';
import { DemoBanner, StatusPill, PriorityPill, TypePill } from './demo-ui';

export const dynamic = 'force-static';

export const metadata = {
  title: 'Case management demo -- SafeEval',
  description:
    'A read-only walkthrough of the SafeEval case-management surface: the eight case-study cases in the reviewer queue. The live product is behind sign-up.',
};

export default function DemoCasesListPage() {
  return (
    <main className="min-h-screen bg-tool text-slate-800">
      <Nav current="/demo/cases" />
      <div className="mx-auto w-full max-w-6xl px-6 py-12">
        <DemoBanner />

        <header className="mb-6">
          <h1 className="text-2xl font-semibold text-slate-900">Cases</h1>
          <p className="mt-1 text-sm text-slate-600">
            Content the engine routed for human review. In the live product a
            reviewer triages, resolves, or escalates each case; here the queue is
            read-only.
          </p>
        </header>

        {/* Desktop table -- mirrors the gated queue columns (ID, subject, type,
            priority, status, source). */}
        <div className="hidden overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Subject</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Priority</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {DEMO_CASES.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/demo/cases/${c.id}`}
                      className="font-mono text-xs text-brand-blue hover:underline"
                    >
                      #{c.ref}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/demo/cases/${c.id}`}
                      className="block max-w-md truncate text-slate-900 hover:underline"
                      title={c.subject}
                    >
                      {c.subject}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <TypePill caseType={c.caseType} />
                  </td>
                  <td className="px-4 py-3">
                    <PriorityPill priority={c.priority} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill status={c.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{c.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile card list. */}
        <ul className="space-y-3 md:hidden">
          {DEMO_CASES.map((c) => (
            <li key={c.id}>
              <Link
                href={`/demo/cases/${c.id}`}
                className="block rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-brand-blue">#{c.ref}</span>
                  <PriorityPill priority={c.priority} />
                </div>
                <p className="mt-2 text-sm font-medium text-slate-900">{c.subject}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <TypePill caseType={c.caseType} />
                  <StatusPill status={c.status} />
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-center text-sm text-slate-500">
          These eight cases are the same set written up on the{' '}
          <Link href="/case-study" className="text-brand-blue hover:underline">
            case study
          </Link>
          . The live product runs the same surface against your own cases.
        </p>
      </div>
      <Footer />
    </main>
  );
}
