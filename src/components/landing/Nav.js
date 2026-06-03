import Link from 'next/link';
// Self-service signup kill-switch -- src/lib/auth/signups.ts. Imported directly
// (not via the auth barrel) so this public landing nav stays SDK-free. Set the
// flag back to true to bring the Sign up CTA back.
import { SIGNUPS_ENABLED } from '@/lib/auth/signups';

// Inlined GitHub "mark" octocat. lucide-react dropped its brand icons (no
// `Github` export in the pinned version), so we ship the canonical SVG path
// directly rather than depend on an icon that isn't there.
function GithubMark({ className }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

// `current` is an optional pathname (e.g. "/evaluator"). When it matches a
// nav target, that link renders in the highlighted "current tab" state instead
// of the default muted-with-hover treatment. Pages that pass nothing (landing,
// product, case study) keep every link in the resting state.
//
// GitHub is intentionally NOT in this cluster: it's visually demoted to a
// subtle icon at the far right of the nav (after the auth CTAs) so it doesn't
// compete with the product/auth links. See the icon link below.
const NAV_LINKS = [
  { href: '/product', label: 'Product' },
  // "Demo" groups the no-signup showcase surfaces (the live evaluator, the
  // threat-intelligence pipeline, and the read-only case-management
  // walkthrough) under one nav item + a /demo hub page. The routes themselves
  // are unchanged, so `aliases` lists the family paths that should still light
  // up the Demo tab as current. (`/demo/cases` is covered by the href prefix.)
  { href: '/demo', label: 'Demo', aliases: ['/evaluator', '/intelligence'] },
  { href: '/case-study', label: 'Case study' },
];

// A nav link is "current" when the pathname matches its href exactly, sits
// beneath it (prefix), or matches one of its aliases (exact or prefix). The
// prefix checks guard against false positives like "/products" by requiring a
// trailing slash.
function isCurrent(link, current) {
  if (!current) return false;
  if (current === link.href || current.startsWith(`${link.href}/`)) return true;
  return (link.aliases || []).some(
    (p) => current === p || current.startsWith(`${p}/`),
  );
}

export default function Nav({ current }) {
  return (
    <nav className="sticky top-0 z-50 bg-tool/80 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="text-xl font-semibold tracking-tight text-slate-900"
        >
          SafeEval
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm">
          {NAV_LINKS.map((link) => {
            const active = isCurrent(link, current);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={
                  active
                    ? 'text-slate-900 font-medium'
                    : 'text-slate-700 hover:text-slate-900 transition-colors'
                }
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          {/* Log in -- secondary auth action, sits left of the Sign up CTA.
              Text link (no fill) so it reads subordinate to the primary
              pill. Mirrors the Sign up button's md-only visibility. */}
          <Link
            href="/login"
            className="hidden md:inline-block text-slate-700 hover:text-slate-900 text-sm transition-colors"
          >
            Log in
          </Link>

          {/* Sign up CTA -- hidden while self-service signup is closed
              (src/lib/auth/signups.ts). Flip SIGNUPS_ENABLED to true to restore
              the live /signup link. Log in (above) stays for existing users. */}
          {SIGNUPS_ENABLED && (
            <Link
              href="/signup"
              className="hidden md:inline-block bg-brand-blue text-white rounded-full px-5 py-2 text-sm hover:bg-brand-blue/90 transition-colors"
            >
              Sign up
            </Link>
          )}

          {/* About -- sits at the far right of the link cluster, just left of
              the GitHub icon. Moved out of the center nav so the resting links
              stay product-focused; rendered as a plain text link matching the
              Log in treatment (no fill). md-only, like its siblings.

              The former For reviewers / Decisions / Retro links were collapsed:
              For reviewers and Decisions are now sub-tabs of /about (so this
              single link covers them), and Retro was retired. aria-current
              fires for any /about route so the nav highlights across all three
              sub-tabs. */}
          <Link
            href="/about"
            aria-current={current === '/about' ? 'page' : undefined}
            className={
              current === '/about'
                ? 'hidden md:inline-block text-slate-900 font-medium text-sm'
                : 'hidden md:inline-block text-slate-700 hover:text-slate-900 text-sm transition-colors'
            }
          >
            About
          </Link>

          {/* GitHub -- demoted to a subtle icon at the far right, after the
              auth CTAs (Linear/Datadog convention). md-only: on mobile the
              right cluster collapses, so visitors use the footer GitHub link
              instead of crowding this row. */}
          <a
            href="https://github.com/sayasys/safeeval"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub repository"
            className="hidden md:inline-flex ml-1 text-slate-500 hover:text-slate-900 transition-colors"
          >
            <GithubMark className="h-5 w-5" />
          </a>
        </div>
      </div>
    </nav>
  );
}
