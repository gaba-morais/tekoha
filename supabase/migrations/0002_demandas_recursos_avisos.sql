-- Demandas (usuário pode criar e gerenciar as suas; admin gerencia todas)
create table if not exists public.demandas (
  id uuid primary key default gen_random_uuid(),
  autor_id uuid not null references auth.users(id) on delete cascade,
  titulo text not null,
  descricao text,
  status text not null default 'aberta' check (status in ('aberta','andamento','concluida')),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create or replace function public.set_demanda_updated_at()
returns trigger as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_demanda_updated_at on public.demandas;
create trigger set_demanda_updated_at
before update on public.demandas
for each row execute procedure public.set_demanda_updated_at();

-- Recursos (apenas admin gerencia)
create table if not exists public.recursos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descricao text,
  quantidade_total numeric not null check (quantidade_total >= 0),
  quantidade_usada numeric not null default 0 check (quantidade_usada >= 0),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create or replace function public.set_recurso_updated_at()
returns trigger as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_recurso_updated_at on public.recursos;
create trigger set_recurso_updated_at
before update on public.recursos
for each row execute procedure public.set_recurso_updated_at();

-- Avisos (admin cria/edita; todos leem)
create table if not exists public.avisos (
  id uuid primary key default gen_random_uuid(),
  autor_id uuid not null references auth.users(id) on delete set null,
  titulo text not null,
  corpo text,
  publicado_em timestamptz not null default now()
);

-- RLS
alter table public.demandas enable row level security;
alter table public.recursos enable row level security;
alter table public.avisos enable row level security;

-- Demandas policies
drop policy if exists "demandas_select" on public.demandas;
create policy "demandas_select" on public.demandas
for select
using (auth.uid() = autor_id or public.is_admin());

drop policy if exists "demandas_insert" on public.demandas;
create policy "demandas_insert" on public.demandas
for insert
with check (auth.uid() = autor_id or public.is_admin());

drop policy if exists "demandas_update" on public.demandas;
create policy "demandas_update" on public.demandas
for update
using (auth.uid() = autor_id or public.is_admin())
with check (auth.uid() = autor_id or public.is_admin());

drop policy if exists "demandas_delete" on public.demandas;
create policy "demandas_delete" on public.demandas
for delete
using (auth.uid() = autor_id or public.is_admin());

-- Recursos policies (somente admin pode mutar; leitura livre)
drop policy if exists "recursos_select" on public.recursos;
create policy "recursos_select" on public.recursos
for select using (true);

drop policy if exists "recursos_insert" on public.recursos;
create policy "recursos_insert" on public.recursos
for insert with check (public.is_admin());

drop policy if exists "recursos_update" on public.recursos;
create policy "recursos_update" on public.recursos
for update using (public.is_admin());

drop policy if exists "recursos_delete" on public.recursos;
create policy "recursos_delete" on public.recursos
for delete using (public.is_admin());

-- Avisos policies (admin cria/edita; todos leem)
drop policy if exists "avisos_select" on public.avisos;
create policy "avisos_select" on public.avisos
for select using (true);

drop policy if exists "avisos_insert" on public.avisos;
create policy "avisos_insert" on public.avisos
for insert with check (public.is_admin());

drop policy if exists "avisos_update" on public.avisos;
create policy "avisos_update" on public.avisos
for update using (public.is_admin());

drop policy if exists "avisos_delete" on public.avisos;
create policy "avisos_delete" on public.avisos
for delete using (public.is_admin());

