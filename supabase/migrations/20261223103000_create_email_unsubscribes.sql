create table if not exists public.email_unsubscribes (
  email_hash text not null,
  list_name text not null,
  created_at timestamptz not null default now(),
  primary key (email_hash, list_name),
  constraint email_unsubscribes_email_hash_hex check (email_hash ~ '^[0-9a-f]{64}$'),
  constraint email_unsubscribes_list_name_nonempty check (length(trim(list_name)) > 0)
);

alter table public.email_unsubscribes enable row level security;
revoke all on table public.email_unsubscribes from anon, authenticated;
grant select, insert, update, delete on table public.email_unsubscribes to service_role;
