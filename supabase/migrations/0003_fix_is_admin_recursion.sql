-- Corrigir possível recursão na função is_admin()
-- O problema ocorre porque a função is_admin() é chamada nas políticas RLS
-- e ela mesma faz queries na tabela usuarios que também tem RLS, causando recursão

-- Recriar a função is_admin() com SECURITY DEFINER para evitar recursão RLS
-- SECURITY DEFINER faz a função executar com privilégios do criador, ignorando RLS
create or replace function public.is_admin()
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  user_role text;
begin
  -- Verificar se há sessão autenticada
  if auth.uid() is null then
    return false;
  end if;
  
  -- Buscar role diretamente, ignorando RLS devido ao SECURITY DEFINER
  select role into user_role
  from public.usuarios
  where id = auth.uid()
  limit 1;
  
  -- Retornar true apenas se role for 'adm'
  return coalesce(user_role = 'adm', false);
end;
$$;

-- Garantir que a função não cause problemas de performance
-- Adicionar índice se não existir para melhorar performance das queries RLS
create index if not exists idx_usuarios_id_role on public.usuarios(id, role);

