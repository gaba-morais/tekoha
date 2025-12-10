-- Tabela de usuários com roles básicas
create extension if not exists "pgcrypto";

create table if not exists public.usuarios (
  id uuid primary key default gen_random_uuid(),
  nome text,
  email text not null unique,
  role text not null default 'padrao' check (role in ('padrao', 'adm')),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create or replace function public.set_usuario_updated_at()
returns trigger as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_usuario_updated_at on public.usuarios;
create trigger set_usuario_updated_at
before update on public.usuarios
for each row execute procedure public.set_usuario_updated_at();

-- RLS
alter table public.usuarios enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select exists (
    select 1 from public.usuarios u
    where u.id = auth.uid() and u.role = 'adm'
  );
$$;

drop policy if exists "usuarios_select" on public.usuarios;
create policy "usuarios_select" on public.usuarios
for select
using (auth.uid() = id or public.is_admin());

drop policy if exists "usuarios_insert" on public.usuarios;
create policy "usuarios_insert" on public.usuarios
for insert
with check (auth.uid() = id or public.is_admin());

drop policy if exists "usuarios_update" on public.usuarios;
create policy "usuarios_update" on public.usuarios
for update
using (auth.uid() = id or public.is_admin())
with check (auth.uid() = id or public.is_admin());

drop policy if exists "usuarios_delete" on public.usuarios;
create policy "usuarios_delete" on public.usuarios
for delete
using (public.is_admin());

