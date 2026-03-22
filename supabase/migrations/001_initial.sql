-- Extinde auth.users cu profil
create table public.users (
  id uuid references auth.users(id) primary key,
  full_name text,
  school_name text,
  subject text,
  grade_levels text[],
  county text,
  logo_url text,
  brand_color text default '2D6A4F',
  plan text default 'free' check (plan in ('free', 'pro')),
  stripe_customer_id text,
  stripe_subscription_id text,
  subscription_end_date timestamptz,
  docs_this_month integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.users enable row level security;
create policy "Users can view own profile"
  on public.users for select using (auth.uid() = id);
create policy "Users can update own profile"
  on public.users for update using (auth.uid() = id);

-- Tabel documente
create table public.documents (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade,
  type text check (type in ('lesson_plan','yearly_plan','activities','ces_program')),
  title text not null,
  inputs jsonb default '{}',
  content jsonb default '{}',
  template_id uuid,
  word_url text,
  excel_url text,
  created_at timestamptz default now()
);
alter table public.documents enable row level security;
create policy "Users can manage own documents"
  on public.documents for all using (auth.uid() = user_id);

-- Trigger: crează profil automat la înregistrare
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Resetare contor lunar (Edge Function cron)
-- Rulează la 1 ale lunii: update public.users set docs_this_month = 0;
