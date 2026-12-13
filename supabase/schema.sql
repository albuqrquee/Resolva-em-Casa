-- Resolve em Casa - Estrutura completa para Supabase (PostgreSQL + RLS)
-- Inclui usuários, e-mails liberados pela Cakto, inventário, progresso, diagnósticos,
-- mensagens de suporte, configurações do vendedor e registros do webhook da Cakto.

create extension if not exists "pgcrypto";

-- 1. E-mails liberados pelo pagamento na Cakto (ou reserva manual do dono)
create table if not exists public.authorized_emails (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  buyer_name text not null default '',
  cakto_order_id text,
  source text not null default 'cakto' check (source in ('cakto', 'manual')),
  status text not null default 'active' check (status in ('active', 'revoked')),
  released_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Perfis e inventário da casa isolados por usuário
create table if not exists public.user_profiles (
  id text primary key,
  email text not null unique,
  display_name text not null default 'Morador',
  home_voltage text not null default '127V' check (home_voltage in ('127V', '220V', 'Bivolt')),
  water_shutoff_note text not null default '',
  breaker_note text not null default '',
  ac_model text not null default '',
  shower_type text not null default '',
  washer_brand text not null default '',
  extra_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Reparos concluídos e favoritos por conta
create table if not exists public.account_repairs (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.user_profiles(id) on delete cascade,
  guide_id text not null,
  completed boolean not null default false,
  favorite boolean not null default false,
  notes text not null default '',
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, guide_id)
);

-- 4. Checklist de aulas concluídas por conta
create table if not exists public.account_lessons (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.user_profiles(id) on delete cascade,
  lesson_id text not null,
  completed boolean not null default false,
  completed_at timestamptz,
  unique (user_id, lesson_id)
);

-- 5. Lembretes de manutenção gamificados por conta
create table if not exists public.account_maintenance (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.user_profiles(id) on delete cascade,
  task_id text not null,
  last_completed_at timestamptz,
  completions integer not null default 0,
  unique (user_id, task_id)
);

-- 6. Caixa de ferramentas virtual por conta
create table if not exists public.account_toolbox (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.user_profiles(id) on delete cascade,
  tool_id text not null,
  owned boolean not null default false,
  unique (user_id, tool_id)
);

-- 7. Diagnósticos do scanner salvos por conta
create table if not exists public.account_diagnostics (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.user_profiles(id) on delete cascade,
  diagnosis_title text not null,
  diagnosis_summary text not null,
  risk_level text not null,
  risk_score integer not null,
  created_at timestamptz not null default now()
);

-- 8. Configurações da Área do vendedor (único registro)
create table if not exists public.seller_settings (
  id text primary key default 'default',
  owner_email text not null,
  owner_pin_hash text,
  support_whatsapp text not null default '',
  support_email text not null default '',
  welcome_template text not null default 'Olá, {{nome}}! Seu acesso ao Resolve em Casa está liberado. Entre usando o e-mail {{email}} (não há cobrança dentro do app).',
  updated_at timestamptz not null default now()
);

-- 9. Mensagens de suporte enviadas por visitantes e compradores
create table if not exists public.support_messages (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null,
  sender_email text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);

-- 10. Registro de webhooks recebidos da Cakto
create table if not exists public.cakto_webhook_logs (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  buyer_email text not null,
  buyer_name text not null default '',
  cakto_order_id text,
  action_taken text not null,
  status_code integer not null,
  received_at timestamptz not null default now()
);

alter table public.authorized_emails enable row level security;
alter table public.user_profiles enable row level security;
alter table public.account_repairs enable row level security;
alter table public.account_lessons enable row level security;
alter table public.account_maintenance enable row level security;
alter table public.account_toolbox enable row level security;
alter table public.account_diagnostics enable row level security;
alter table public.seller_settings enable row level security;
alter table public.support_messages enable row level security;
alter table public.cakto_webhook_logs enable row level security;

-- Políticas por conta quando usando Supabase Auth diretamente (Service Role no servidor opera com bypass controlado)
create policy "Usuário vê seu próprio perfil"
  on public.user_profiles for select using (auth.uid()::text = id);

create policy "Usuário atualiza seu próprio perfil"
  on public.user_profiles for update using (auth.uid()::text = id);

create policy "Usuário gerencia seus reparos"
  on public.account_repairs for all using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);

create policy "Usuário gerencia suas aulas"
  on public.account_lessons for all using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);

create policy "Usuário gerencia sua manutenção"
  on public.account_maintenance for all using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);

create policy "Usuário gerencia sua caixa"
  on public.account_toolbox for all using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);

create policy "Usuário gerencia seus diagnósticos"
  on public.account_diagnostics for all using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);

create or replace function public.is_email_authorized(check_email text)
returns boolean
language sql
security definer
as $$
  select exists (
    select 1
    from public.authorized_emails
    where lower(trim(email)) = lower(trim(check_email))
      and status = 'active'
  );
$$;
