begin;

create table public.character_sheets (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  sheet jsonb not null check (jsonb_typeof(sheet) = 'object'),
  revision integer not null default 1 check (revision > 0)
);

alter table public.character_sheets enable row level security;
revoke all on public.character_sheets from public, anon, authenticated;
grant select, insert on public.character_sheets to authenticated;
grant update (sheet, revision) on public.character_sheets to authenticated;

create policy "Owner reads their sheet"
on public.character_sheets for select to authenticated
using (
  owner_id = (select auth.uid())
  and owner_id = '4f25dc1e-59d1-4602-94a5-9f03b2ca90bb'::uuid
);

create policy "Owner creates their sheet"
on public.character_sheets for insert to authenticated
with check (
  owner_id = (select auth.uid())
  and owner_id = '4f25dc1e-59d1-4602-94a5-9f03b2ca90bb'::uuid
);

create policy "Owner updates their sheet"
on public.character_sheets for update to authenticated
using (
  owner_id = (select auth.uid())
  and owner_id = '4f25dc1e-59d1-4602-94a5-9f03b2ca90bb'::uuid
)
with check (
  owner_id = (select auth.uid())
  and owner_id = '4f25dc1e-59d1-4602-94a5-9f03b2ca90bb'::uuid
);

commit;
