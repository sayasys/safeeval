import Link from 'next/link';

// The three /about sub-tabs. Each is a real route (server-rendered,
// bookmarkable, SEO-friendly), so the bar is a set of navigation links with
// aria-current marking the active one -- not a client-side tab widget. The
// `active` prop is the key of the tab the hosting route renders.
//
// "For reviewers" and "Decisions" used to be top-level routes (/for-reviewers,
// /decisions). They were collapsed in here so the global nav carries a single
// "About" link instead of four. /retro was retired entirely.
const TABS = [
  { key: 'about-me', href: '/about', label: 'About me' },
  { key: 'for-reviewers', href: '/about/for-reviewers', label: 'For reviewers' },
  { key: 'decisions', href: '/about/decisions', label: 'Decisions' },
];

export default function AboutTabs({ active }) {
  return (
    <div className="sticky top-16 z-40 border-b border-slate-200 bg-tool/80 backdrop-blur-md">
      <div className="mx-auto max-w-[720px] px-6">
        <nav
          className="-mb-px flex gap-1 overflow-x-auto"
          aria-label="About sections"
        >
          {TABS.map((t) => {
            const isActive = t.key === active;
            return (
              <Link
                key={t.key}
                href={t.href}
                aria-current={isActive ? 'page' : undefined}
                className={
                  isActive
                    ? 'whitespace-nowrap border-b-2 border-brand-blue px-4 py-3 text-sm font-medium text-slate-900'
                    : 'whitespace-nowrap border-b-2 border-transparent px-4 py-3 text-sm text-slate-500 hover:text-slate-900 transition-colors'
                }
              >
                {t.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
