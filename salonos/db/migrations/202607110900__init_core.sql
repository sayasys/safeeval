-- S0 bootstrap migration: multi-tenant primitives only.
-- salons is the tenancy root; events is the append-only spine (§9) that
-- records every AI action with rationale. S1 adds clients/services/bookings
-- as its own data-model delta.

create table salons (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  line_channel_id text,
  created_at timestamptz not null default now(),
  -- Soft delete per storage lifecycle (§6.3); hard purge at 30 days is a
  -- scheduled job that arrives with S1 (first slice storing personal data).
  deleted_at timestamptz
);

create table events (
  id bigint generated always as identity primary key,
  salon_id uuid not null references salons (id),
  -- 'agent:<role>' | 'owner' | 'system'
  actor text not null,
  action text not null,
  rationale text,
  payload jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index events_salon_id_created_at_idx on events (salon_id, created_at);

-- Append-only: revoke row mutation from every non-superuser path.
revoke update, delete on events from anon, authenticated, service_role;

-- RLS on salon_id everywhere (ADR-0003). The service role bypasses RLS by
-- design; these policies govern anon/authenticated access. S1 hardens them
-- (owner auth, membership table) and adds the RLS test suite.
alter table salons enable row level security;
alter table events enable row level security;

create policy salon_isolation_select on salons
  for select using (id = (select nullif(auth.jwt() ->> 'salon_id', ''))::uuid);

create policy events_salon_isolation_select on events
  for select using (salon_id = (select nullif(auth.jwt() ->> 'salon_id', ''))::uuid);
