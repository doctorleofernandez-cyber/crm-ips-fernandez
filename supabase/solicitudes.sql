-- ════════ Sistema de Gestión Fernández — Mis solicitudes (permisos e incapacidades) ════════
-- Pegar completo en Supabase → SQL Editor → Run. Se puede correr más de una vez.
-- Requiere haber corrido antes esquema.sql y separar-datos.sql.
--
-- Qué hace:
--  1) Tabla "solicitudes": cada empleado (clínica o laboratorio) pide permisos, vacaciones o
--     reporta incapacidades. Cada persona SOLO ve las suyas; Gestión Humana y el dueño ven todas
--     y son los únicos que aprueban o rechazan.
--  2) Archivos: la foto o PDF de la incapacidad se guarda en la carpeta privada
--     "archivos/incapacidades/<correo>/...". Solo la ven su dueño, Gestión Humana y el Dr. Leo.
--  La incapacidad digital NO reemplaza la física: el empleado igual la entrega en original.

create table if not exists public.solicitudes (
  id               uuid primary key default gen_random_uuid(),
  creado           timestamptz not null default now(),
  email            text not null default public.mi_email(),
  nombre           text not null default '',
  empresa          text not null check (empresa in ('ips', 'lab')),
  tipo             text not null check (tipo in ('permiso', 'incapacidad', 'vacaciones', 'calamidad', 'luto', 'otro')),
  desde            date not null,
  hasta            date not null,
  unidad           text not null default 'dias' check (unidad in ('dias', 'horas')),
  cantidad         numeric not null default 0,
  motivo           text not null default '',
  remunerado       text not null default 'si' check (remunerado in ('si', 'no')),
  archivo          text,
  archivo_nombre   text,
  estado           text not null default 'pendiente' check (estado in ('pendiente', 'aprobada', 'rechazada')),
  respuesta        text,
  decidio          text,
  decidido         timestamptz,
  fisica_entregada boolean not null default false
);
create index if not exists solicitudes_email_idx on public.solicitudes (email);
alter table public.solicitudes enable row level security;

-- ¿Quien entró administra Gestión Humana?
create or replace function public.gh_puede(escribir boolean) returns boolean
language sql stable security definer set search_path = public as $$
  select public.es_dueno() or (public.es_permitido() and
    case when escribir then 'gh' = any(public.mis_modulos('editar')) else 'gh' = any(public.mis_modulos('leer')) end)
$$;
grant execute on function public.gh_puede(boolean) to authenticated;

drop policy if exists "solic_ver"     on public.solicitudes;
drop policy if exists "solic_crear"   on public.solicitudes;
drop policy if exists "solic_decidir" on public.solicitudes;
drop policy if exists "solic_borrar"  on public.solicitudes;
-- Ver: las propias, o todas si administra Gestión Humana
create policy "solic_ver" on public.solicitudes for select to authenticated
  using (email = public.mi_email() or public.gh_puede(false));
-- Crear: solo a su nombre, siempre pendiente
create policy "solic_crear" on public.solicitudes for insert to authenticated
  with check (email = public.mi_email() and estado = 'pendiente' and decidio is null and (public.es_permitido() or public.es_dueno()));
-- Aprobar / rechazar / marcar la física recibida: solo Gestión Humana o el dueño
create policy "solic_decidir" on public.solicitudes for update to authenticated
  using (public.gh_puede(true)) with check (public.gh_puede(true));
-- Borrar: el dueño, o el empleado mientras su solicitud siga pendiente
create policy "solic_borrar" on public.solicitudes for delete to authenticated
  using (public.es_dueno() or (email = public.mi_email() and estado = 'pendiente'));
grant select, insert, update, delete on public.solicitudes to authenticated;

-- Carpeta de cada persona dentro de "incapacidades" (el correo con los mismos cambios que Nube.archivos.ruta)
create or replace function public.mi_carpeta() returns text
language sql stable as $$
  select left(trim(both '-' from regexp_replace(public.mi_email(), '[^A-Za-z0-9._-]+', '-', 'g')), 80)
$$;
grant execute on function public.mi_carpeta() to authenticated;

-- Reglas de archivos (igual que en separar-datos.sql, más la carpeta de incapacidades)
create or replace function public.puede_archivo(ruta text, escribir boolean) returns boolean
language sql stable security definer set search_path = public as $$
  select public.es_dueno() or (public.es_permitido() and case split_part(ruta, '/', 1)
    when 'gh'  then case when escribir then 'gh' = any(public.mis_modulos('editar'))
                         else 'gh' = any(public.mis_modulos('leer')) end
    when 'mkt' then case when escribir then 'mkt' = any(public.mis_modulos('editar'))
                         else public.mis_modulos('leer') && array['mkt', 'gh'] end
    when 'con' then case when escribir then 'con' = any(public.mis_modulos('editar'))
                         else 'con' = any(public.mis_modulos('leer')) end
    when 'fac' then case when escribir then 'fac' = any(public.mis_modulos('editar'))
                         else public.mis_modulos('leer') && array['fac', 'con'] end
    when 'incapacidades' then split_part(ruta, '/', 2) = public.mi_carpeta()
                         or (case when escribir then 'gh' = any(public.mis_modulos('editar'))
                                  else 'gh' = any(public.mis_modulos('leer')) end)
    else false end)
$$;

-- Avisos por correo (función "avisos"): marca si ya se avisó a Gestión Humana
alter table public.solicitudes add column if not exists avisado boolean not null default false;
grant all on public.solicitudes to service_role;
