-- ════════ CEO de las Empresas Fernández ════════
-- Por encima del gerente general está el CEO: tiene en la nube los mismos poderes que el administrador
-- principal (todos los permisos y modificaciones). Solo el administrador principal (doctorleofernandez@gmail.com)
-- puede nombrar o quitar CEO. Se puede correr más de una vez.
create table if not exists public.directores (
  email  text primary key,
  nombre text not null default '',
  creado timestamptz not null default now()
);
alter table public.directores enable row level security;
drop policy if exists "dir_ver"    on public.directores;
drop policy if exists "dir_crear"  on public.directores;
drop policy if exists "dir_borrar" on public.directores;
drop policy if exists "dir_cambiar" on public.directores;
-- Ver: el administrador principal ve todos; cada CEO se ve a sí mismo
create policy "dir_ver" on public.directores for select to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) in ('doctorleofernandez@gmail.com', email));
-- Nombrar, cambiar o quitar: solo el administrador principal
create policy "dir_crear" on public.directores for insert to authenticated
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = 'doctorleofernandez@gmail.com');
create policy "dir_cambiar" on public.directores for update to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'doctorleofernandez@gmail.com')
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = 'doctorleofernandez@gmail.com');
create policy "dir_borrar" on public.directores for delete to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'doctorleofernandez@gmail.com');
grant select, insert, update, delete on public.directores to authenticated;
grant all on public.directores to service_role;

-- "Dueño" = el administrador principal o un CEO
create or replace function public.es_dueno() returns boolean
language sql stable security definer set search_path = public as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = 'doctorleofernandez@gmail.com'
      or exists (select 1 from public.directores d where d.email = lower(coalesce(auth.jwt() ->> 'email', '')))
$$;
grant execute on function public.es_dueno() to authenticated;

-- Datos del módulo del CEO (claves 'ceo_...'): los ven y modifican el administrador principal, los CEO
-- y el gerente general (quien edita todas las empresas). El resto del equipo no los ve.
create or replace function public.modulo_de(c text) returns text
language sql immutable as $$
  select case
    when c like 'lab\_mkt\_%' or c like 'mkt\_%'          then 'mkt'
    when c like 'gh\_%'                                    then 'gh'
    when c like 'con\_%'                                   then 'con'
    when c in ('facturas_ips', 'lab_facturas') or c like 'fac\_%' then 'fac'
    when c like 'lab\_%'                                   then 'lab'
    when c like 'metas\_%' or c like 'taller\_%' or c like 'audc\_%' then 'ips'
    when c like 'ceo\_%'                                   then 'direccion'
    when c like 'apariencia\_%'                            then 'personal'
    when c in ('usuarios_sistema', 'permisos_roles', 'correos_sistema', 'config_clinica') then 'sistema'
    else 'comun'
  end
$$;
create or replace function public.es_gerente_general() returns boolean
language sql stable security definer set search_path = public as $$
  select public.mis_modulos('editar') @> array['ips', 'lab', 'gh', 'mkt', 'fac', 'con']
$$;
create or replace function public.puede_leer(c text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.es_dueno() or (public.es_permitido() and (
       public.modulo_de(c) in ('sistema', 'comun')
    or (public.modulo_de(c) = 'personal' and c = 'apariencia_' || public.mi_email())
    or (public.modulo_de(c) = 'direccion' and public.es_gerente_general())
    or public.modulo_de(c) = any(public.mis_modulos('leer'))
    or public.lectores_extra(c) && public.mis_modulos('leer')
  ))
$$;
create or replace function public.puede_escribir(c text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.es_dueno() or (public.es_permitido() and (
       public.modulo_de(c) = 'comun'
    or (public.modulo_de(c) = 'personal' and c = 'apariencia_' || public.mi_email())
    or (public.modulo_de(c) = 'direccion' and public.es_gerente_general())
    or (public.modulo_de(c) not in ('sistema', 'personal') and public.modulo_de(c) = any(public.mis_modulos('editar')))
    or public.escritores_extra(c) && public.mis_modulos('editar')
  ))
$$;
