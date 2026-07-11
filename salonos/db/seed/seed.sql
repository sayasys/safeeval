-- Synthetic seed data only — never real PII (§6.3).
-- Idempotent: fixed UUIDs + on conflict do nothing.

insert into salons (id, name, line_channel_id)
values ('00000000-0000-4000-a000-000000000001', 'ร้านเล็บตัวอย่าง (Demo Nail Studio)', null)
on conflict (id) do nothing;

insert into events (salon_id, actor, action, rationale, payload)
select
  '00000000-0000-4000-a000-000000000001',
  'system',
  'seed_applied',
  'S0 bootstrap seed — proves the migrate/seed pipeline end to end',
  '{"slice": "S0"}'::jsonb
where not exists (
  select 1 from events
  where salon_id = '00000000-0000-4000-a000-000000000001'
    and action = 'seed_applied'
);
