-- Directrices, observaciones y tareas (10 dic 2026). Se corre una sola vez en Supabase → SQL Editor.
-- 1) Solo las envían el CEO, el gerente general y el Dr. Leo (puede_dirigir()). Los demás las ven y las
--    ejecutan (en proceso / cumplida); ya no se crean observaciones entre compañeros.
-- 2) Cada módulo ve las de su área (por ejemplo, todo Facturación ve las del área «Facturación»),
--    además de las suyas.
drop policy if exists "dir_crear" on public.directrices;
create policy "dir_crear" on public.directrices for insert to authenticated
  with check (public.puede_dirigir() and lower(de_email) = lower(public.mi_email()));

create or replace function public.area_modulo(a text) returns text
language sql immutable as $$
  select case a
    when 'Facturación' then 'fac' when 'Contabilidad' then 'con' when 'Marketing' then 'mkt'
    when 'Gestión Humana' then 'gh' when 'Laboratorio' then 'lab'
    when 'Clínica' then 'ips' when 'Gerencia clínica' then 'ips' when 'Auditoría clínica' then 'ips'
    else null end
$$;

drop policy if exists "dir_ver" on public.directrices;
create policy "dir_ver" on public.directrices for select to authenticated
  using (public.puede_dirigir()
         or lower(para_email) = lower(public.mi_email())
         or lower(de_email) = lower(public.mi_email())
         or public.area_modulo(area) = any(public.mis_modulos('leer')));

-- 3) Usuarios: saber quién ya creó su clave (para que Ajustes → Usuarios no diga «falta crear su clave»
--    a quien ya entra). Solo lo pueden consultar el Dr. Leo, el CEO y el gerente general.
create or replace function public.cuentas_con_clave() returns setof text
language sql stable security definer set search_path = public, auth as $$
  select lower(u.email)::text from auth.users u
  where u.encrypted_password is not null and u.encrypted_password <> ''
    and (public.puede_dirigir() or public.es_dueno())
$$;
revoke all on function public.cuentas_con_clave() from public, anon;
grant execute on function public.cuentas_con_clave() to authenticated;
