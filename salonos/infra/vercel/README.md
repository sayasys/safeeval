# Vercel configuration (transcribed, per §6.4)

Everything clickable in the Vercel dashboard is recorded here in the same
slice it was clicked, or it didn't happen.

## Project settings (one-time, manual)

| Setting | Value |
|---|---|
| Framework preset | Next.js |
| Root Directory | `salonos/apps/web` |
| Include files outside Root Directory | **enabled** (monorepo packages) |
| Install Command | default (`pnpm install`) — pnpm detected from `packageManager` |
| Build Command | default (`next build`) |
| Node version | 22.x (from `salonos/.nvmrc`) |
| Production branch | `main` |

## Environment variables (Vercel secret store, §6.3)

Set for Production + Preview. Names and meanings in `salonos/.env.example`;
values live only in the Vercel dashboard. Rotate quarterly.

- `LINE_CHANNEL_SECRET`
- `LINE_CHANNEL_TOKEN`
- `ANTHROPIC_API_KEY`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `OPN_SECRET_KEY`

## Pipeline (§6.5)

`local → Vercel preview (per-PR, destroyed on merge) → production`.
Promotion is merge-driven; no manual deploys. Preview deploys are created by
Vercel's Git integration on every PR; production deploys on merge to `main`.

## Status

- [ ] Vercel project created and linked to the repo (**S0 blocker — needs
  account access**; tracked in `docs/STATE.md`)
- [x] App-level config committed at `apps/web/vercel.json`
