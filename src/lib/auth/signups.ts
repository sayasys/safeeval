// Self-service signup kill-switch (single source of truth).
//
// While SIGNUPS_ENABLED is false, public self-service registration into the
// gated /app SaaS product is CLOSED:
//   * the /signup page renders a "sign-ups are closed" notice instead of the
//     registration form (src/app/signup/page.js),
//   * signUpWithEmailPassword short-circuits and refuses to create an account
//     even if called directly / from a crafted request (src/lib/auth/actions.ts),
//   * the Sign up CTAs are hidden in the nav, the demo hub, the demo case
//     banner, and the login page's "create an account" link.
//
// Login, password reset/recovery, and the public demo surfaces are unaffected:
// existing users can still sign in.
//
// TO RE-ENABLE self-service signup when the SaaS product is ready:
//   1. Set SIGNUPS_ENABLED = true here. That is the only code change needed --
//      every CTA, the /signup page, and the signUpWithEmailPassword guard all
//      read this one flag.
//   2. NOTE: the email/password and OAuth identities are auto-provisioned by
//      the auth provider (Supabase). Flipping this flag closes the in-app
//      surfaces, but for a hard provider-side close (so a direct Supabase call
//      with the public anon key also cannot register), additionally disable
//      sign-ups in the Supabase dashboard (Authentication -> Sign In / Providers
//      -> "Allow new users to sign up"). Re-enable it there when flipping this
//      flag back to true.
//
// Kept SDK-free and dependency-free so it can be imported from public landing /
// demo components without pulling the auth provider (and the Supabase SDK) into
// those bundles.
export const SIGNUPS_ENABLED = false;
