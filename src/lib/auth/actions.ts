// Provider-agnostic auth actions invoked from the signup / login pages and
// from any client-side sign-out trigger. These are the only auth-action
// surfaces the rest of the codebase ever sees; the underlying SDK calls
// live behind getSupabaseAuthBrowserClient in provider.ts.
//
// Cookie contract:
//   On a successful sign-in or sign-up the access_token is written to the
//   SESSION_COOKIE_NAME cookie so the Next.js middleware (which runs server-
//   side and cannot see localStorage) can gate /app/* routes. The cookie is
//   not HttpOnly because it is set from client JS; Phase 2 hardens this by
//   moving the cookie write into a server route. See scoping memo
//   2026-05-28 section 11.1 for the deferred-hardening note.

import { getSupabaseAuthBrowserClient } from './provider';
import { SESSION_COOKIE_NAME } from './session';
import { SIGNUPS_ENABLED } from './signups';
import type { OAuthProvider } from './types';

export interface AuthActionResult {
  ok: boolean;
  // Provider-agnostic error message; UI surfaces this verbatim.
  error?: string;
  // Set true only by signUpWithEmailPassword when the provider accepted the
  // signup but no session was established because email confirmation is
  // pending (Supabase returns a user with a null session). The UI uses this
  // to show a "check your email" message instead of redirecting into the
  // gated app, where the missing session would silently bounce the user.
  // Provider-agnostic boolean -- the underlying Supabase Session never leaves
  // provider.ts/actions.ts, per the migration-readiness rule in types.ts.
  pendingEmailConfirmation?: boolean;
}

// Minimal DOM type surface. The auth module is compiled under a Node-target
// tsconfig (no DOM lib); declaring just the two browser globals we touch
// keeps the rest of the module Node-only without dragging in the full DOM
// types.
interface DocumentLike {
  cookie: string;
}
interface WindowLike {
  location: { protocol: string };
}

function getDocument(): DocumentLike | undefined {
  return (globalThis as unknown as { document?: DocumentLike }).document;
}

function getWindow(): WindowLike | undefined {
  return (globalThis as unknown as { window?: WindowLike }).window;
}

function writeSessionCookie(accessToken: string, expiresInSec: number): void {
  const doc = getDocument();
  if (!doc) return;
  const maxAge = Math.max(60, expiresInSec);
  const win = getWindow();
  const secure = win?.location.protocol === 'https:';
  const parts = [
    `${SESSION_COOKIE_NAME}=${accessToken}`,
    'Path=/',
    `Max-Age=${maxAge}`,
    'SameSite=Lax',
  ];
  if (secure) parts.push('Secure');
  doc.cookie = parts.join('; ');
}

function clearSessionCookie(): void {
  const doc = getDocument();
  if (!doc) return;
  doc.cookie = `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
}

interface SupabaseSessionShape {
  access_token: string;
  expires_in?: number | null;
}

function persistFromSession(session: SupabaseSessionShape | null | undefined): void {
  if (!session?.access_token) return;
  writeSessionCookie(session.access_token, session.expires_in ?? 3600);
}

// Translate one Supabase auth-state event into the cookie side-effect. Split
// out from startSessionCookieSync so the cookie contract can be unit-tested
// without constructing a Supabase client or dispatching real SDK events.
//
//   SIGNED_OUT                 -> clear the cookie.
//   SIGNED_IN / INITIAL_SESSION / TOKEN_REFRESHED / USER_UPDATED
//                              -> (re)write the cookie from the freshest
//                                 session so the server-side middleware never
//                                 reads a stale access token.
//
// persistFromSession no-ops on a null/absent session, so SIGNED_OUT is the
// only event that must explicitly clear.
export function applyAuthStateToCookie(
  event: string,
  session: SupabaseSessionShape | null | undefined,
): void {
  if (event === 'SIGNED_OUT') {
    clearSessionCookie();
    return;
  }
  persistFromSession(session);
}

// Idempotency guard: the auth-state listener must be registered exactly once
// per browser session. A second registration would double-write the cookie on
// every token refresh.
let cookieSyncSubscription: { unsubscribe: () => void } | null = null;

// THE LOAD-BEARING REFRESH FIX. The Supabase SDK auto-refreshes the JWT in
// localStorage (autoRefreshToken: true in provider.ts) roughly hourly, but it
// never touches the SESSION_COOKIE_NAME cookie that the server-side middleware
// reads -- the cookie was written only at sign-in with Max-Age = the original
// expires_in (~1h). So ~1h after sign-in the cookie expires and every server
// route stops seeing the session: /app/* fails closed (redirect to /signup)
// while /evaluator fails open (silently degrades to the public demo), which
// reads to the user as "the Evaluator signed me out and dropped me to the demo
// page".
//
// Registering onAuthStateChange keeps the cookie in lockstep with the SDK's
// localStorage session: TOKEN_REFRESHED re-writes the cookie with the new
// access token and Max-Age, SIGNED_OUT clears it, and SIGNED_IN covers both the
// password path (redundant with signInWithPassword, harmless) and the OAuth
// callback path (which previously never wrote the cookie at all -- see
// signInWithOAuth). The SDK also fires INITIAL_SESSION on subscribe, which
// re-writes the cookie from a freshly-rehydrated localStorage session on every
// page load -- a free recovery path if the cookie had already lapsed.
//
// Mounted once from the AuthBoot client component in the root layout. Returns a
// disposer so a remounting React effect stays idempotent.
export function startSessionCookieSync(): () => void {
  if (cookieSyncSubscription) return () => {};
  let client;
  try {
    client = getSupabaseAuthBrowserClient();
  } catch {
    // Env vars missing (e.g. a deployment without auth configured): nothing to
    // sync. No-op rather than throwing inside a boot effect.
    return () => {};
  }
  const { data } = client.auth.onAuthStateChange((event, session) => {
    applyAuthStateToCookie(event, session as SupabaseSessionShape | null);
  });
  cookieSyncSubscription = data.subscription;
  return () => {
    data.subscription.unsubscribe();
    cookieSyncSubscription = null;
  };
}

export async function signUpWithEmailPassword(
  email: string,
  password: string,
): Promise<AuthActionResult> {
  // Self-service signup kill-switch (src/lib/auth/signups.ts). Refuse here, in
  // the action itself, so a crafted request that bypasses the hidden UI still
  // cannot create an account. Flip SIGNUPS_ENABLED back to true to re-open.
  if (!SIGNUPS_ENABLED) {
    return { ok: false, error: 'Self-service sign-up is currently closed.' };
  }
  try {
    const client = getSupabaseAuthBrowserClient();
    const { data, error } = await client.auth.signUp({ email, password });
    if (error) return { ok: false, error: error.message };
    // If email confirmation is enabled in the Supabase project, session is
    // null on signup -- the user has to verify before signing in. If
    // confirmation is disabled, the session is populated immediately and we
    // can write the cookie so /app/* is reachable on the next nav.
    persistFromSession(data.session as SupabaseSessionShape | null);
    // Surface the confirmation-pending case so the UI can tell the user to
    // check their email rather than redirecting into the gated app with no
    // session. Supabase signals this with a user present but no session.
    const pendingEmailConfirmation = Boolean(data.user) && !data.session;
    return { ok: true, pendingEmailConfirmation };
  } catch (err) {
    return { ok: false, error: errorMessage(err) };
  }
}

export async function signInWithEmailPassword(
  email: string,
  password: string,
): Promise<AuthActionResult> {
  try {
    const client = getSupabaseAuthBrowserClient();
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error: error.message };
    persistFromSession(data.session as SupabaseSessionShape | null);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: errorMessage(err) };
  }
}

export async function signInWithOAuth(
  provider: OAuthProvider,
  redirectTo?: string,
): Promise<AuthActionResult> {
  try {
    const client = getSupabaseAuthBrowserClient();
    const { error } = await client.auth.signInWithOAuth({
      provider,
      options: redirectTo ? { redirectTo } : undefined,
    });
    if (error) return { ok: false, error: error.message };
    // OAuth flows complete via redirect; nothing more to do here. On return,
    // the SDK's detectSessionInUrl (provider.ts) rehydrates the session and
    // fires SIGNED_IN, which startSessionCookieSync turns into the first cookie
    // write -- so the OAuth path is now covered by the same listener that keeps
    // the cookie fresh, without a dedicated /auth/callback route.
    return { ok: true };
  } catch (err) {
    return { ok: false, error: errorMessage(err) };
  }
}

// Password recovery -- step 1. Triggers the provider's recovery email. The
// redirectTo is the absolute URL the email link lands on after the provider's
// token-verify hop; it must be registered in the provider's allowed redirect
// URLs (Supabase Auth -> URL Configuration -> Redirect URLs) or the provider
// silently falls back to the Site URL. The recovery page passes
// `${origin}/reset-password` so the link returns the user to the new-password
// form. Always resolves ok on a well-formed request even if the address has no
// account -- the provider does not disclose account existence, and neither do
// we (the caller shows a neutral "check your email" message).
export async function requestPasswordReset(
  email: string,
  redirectTo?: string,
): Promise<AuthActionResult> {
  try {
    const client = getSupabaseAuthBrowserClient();
    const { error } = await client.auth.resetPasswordForEmail(
      email,
      redirectTo ? { redirectTo } : undefined,
    );
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: errorMessage(err) };
  }
}

// Password recovery -- step 2. Sets a new password on the currently-active
// session. The recovery link establishes that session via the SDK's
// detectSessionInUrl (provider.ts) before this runs, so updateUser writes the
// new password against the recovered identity. The SDK fires USER_UPDATED on
// success, which startSessionCookieSync turns into a fresh middleware cookie --
// so the user is fully signed in afterward and the caller can route into /app.
// No new session object is handled here; the cookie sync owns that side effect.
export async function updateUserPassword(
  newPassword: string,
): Promise<AuthActionResult> {
  try {
    const client = getSupabaseAuthBrowserClient();
    const { error } = await client.auth.updateUser({ password: newPassword });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: errorMessage(err) };
  }
}

// Browser-only. Reports whether an auth session is currently active and keeps
// reporting as that changes. The /reset-password page uses this to decide
// between the "set a new password" form (a recovery link established a session)
// and the "request a reset email" form. The recovery link's tokens are parsed
// out of the URL asynchronously by the SDK, so the session can appear a beat
// after mount; the onAuthStateChange subscription flips the page into recovery
// mode when it does, and the immediate getSession() check covers the case where
// the SDK already finished (e.g. the user navigated here holding a session
// established on another page). Returns a disposer.
export function watchForActiveSession(
  onChange: (hasSession: boolean) => void,
): () => void {
  let client;
  try {
    client = getSupabaseAuthBrowserClient();
  } catch {
    // Env vars missing: no session is possible. Report once and no-op.
    onChange(false);
    return () => {};
  }
  client.auth
    .getSession()
    .then(({ data }) => onChange(Boolean(data.session)))
    .catch(() => onChange(false));
  const { data } = client.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT') {
      onChange(false);
      return;
    }
    onChange(Boolean(session));
  });
  return () => data.subscription.unsubscribe();
}

export async function signOut(): Promise<AuthActionResult> {
  try {
    const client = getSupabaseAuthBrowserClient();
    const { error } = await client.auth.signOut();
    clearSessionCookie();
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err) {
    clearSessionCookie();
    return { ok: false, error: errorMessage(err) };
  }
}

function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return 'Unknown auth error.';
}
