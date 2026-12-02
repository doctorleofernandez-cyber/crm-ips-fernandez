-- ════════ Sistema de Gestión Fernández — base de datos ════════
-- Pegar completo en Supabase → SQL Editor → Run. Se puede correr más de una vez.

-- 1) Correos autorizados para entrar (los agrega el dueño desde Ajustes → Usuarios)
create table if not exists public.permitidos (
  email  text primary key,
  nombre text,
  creado timestamptz default now()
);

-- 2) Los datos del sistema (cada dato con su nombre y su contenido)
create table if not exists public.datos (
  clave           text primary key,
  valor           text,
  actualizado     timestamptz default now(),
  actualizado_por text
);

alter table public.permitidos enable row level security;
alter table public.datos      enable row level security;

-- ¿Quien entró es el dueño?
create or replace function public.es_dueno() returns boolean
language sql stable as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = 'doctorleofernandez@gmail.com'
$$;

-- ¿Quien entró tiene permiso? (el dueño, o un correo autorizado)
create or replace function public.es_permitido() returns boolean
language sql stable security definer set search_path = public as $$
  select public.es_dueno()
      or exists (select 1 from public.permitidos p where p.email = lower(auth.jwt() ->> 'email'))
$$;

-- Reglas: solo personas autorizadas ven y guardan datos
drop policy if exists "datos_leer"    on public.datos;
drop policy if exists "datos_crear"   on public.datos;
drop policy if exists "datos_cambiar" on public.datos;
drop policy if exists "datos_borrar"  on public.datos;
create policy "datos_leer"    on public.datos for select to authenticated using (public.es_permitido());
create policy "datos_crear"   on public.datos for insert to authenticated with check (public.es_permitido());
create policy "datos_cambiar" on public.datos for update to authenticated using (public.es_permitido()) with check (public.es_permitido());
create policy "datos_borrar"  on public.datos for delete to authenticated using (public.es_permitido());

-- Reglas: solo el dueño autoriza o quita correos; cada quien ve el suyo
drop policy if exists "permitidos_ver"     on public.permitidos;
drop policy if exists "permitidos_agregar" on public.permitidos;
drop policy if exists "permitidos_cambiar" on public.permitidos;
drop policy if exists "permitidos_quitar"  on public.permitidos;
create policy "permitidos_ver"     on public.permitidos for select to authenticated using (public.es_dueno() or email = lower(auth.jwt() ->> 'email'));
create policy "permitidos_agregar" on public.permitidos for insert to authenticated with check (public.es_dueno());
create policy "permitidos_cambiar" on public.permitidos for update to authenticated using (public.es_dueno()) with check (public.es_dueno());
create policy "permitidos_quitar"  on public.permitidos for delete to authenticated using (public.es_dueno());

-- Acceso: nada para visitantes sin cuenta; solo para quien entró
revoke all on public.datos, public.permitidos from anon;
grant select, insert, update, delete on public.datos, public.permitidos to authenticated;
grant execute on function public.es_permitido() to authenticated;
grant execute on function public.es_dueno() to authenticated;
