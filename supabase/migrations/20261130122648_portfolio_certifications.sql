create table public.certifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 150),
  issuer text not null check (char_length(btrim(issuer)) between 1 and 150),
  issued_on date check (issued_on between date '1900-01-01' and date '9999-12-31'),
  credential_url text check (char_length(credential_url) <= 2048 and credential_url ~ '^https://[^[:space:]]+$'),
  created_at timestamptz not null default now()
);

create index certifications_owner_date_idx
  on public.certifications (user_id, issued_on desc nulls last, created_at desc);

alter table public.certifications enable row level security;
revoke all on public.certifications from public, anon, authenticated;
grant select on public.certifications to anon, authenticated;
grant insert, update, delete on public.certifications to authenticated;

create policy "Public can read certifications"
  on public.certifications for select to anon, authenticated
  using (true);

create policy "Owners can manage their certifications"
  on public.certifications for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
