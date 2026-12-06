-- ════════ Profesionales y especialistas — cuentas de cobro y aportes a salud y pensión ════════
-- Cada profesional (clínica o laboratorio) genera su cuenta de cobro del mes y sube la planilla PILA
-- (aportes a salud, pensión y ARL). Cada quien ve SOLO las suyas; las revisan y pagan Contabilidad,
-- Gestión Humana, el gerente general, el CEO y el dueño. Archivos en "archivos/cobros/<correo>/...".
create table if not exists public.cuentas_cobro (
  id              uuid primary key default gen_random_uuid(),
  creado          timestamptz not null default now(),
  email           text not null default public.mi_email(),
  nombre          text not null default '',
  documento       text not null default '',
  empresa         text not null check (empresa in ('ips', 'lab')),
  periodo         text not null,               -- 'AAAA-MM'
  concepto        text not null default '',
  valor           numeric not null check (valor > 0),
  banco           text not null default '',
  cuenta          text not null default '',
  telefono        text not null default '',
  ciudad          text not null default 'Bogotá D.C.',
  planilla        text,                         -- ruta del PDF de la planilla PILA
  planilla_nombre text,
  planilla_valor  numeric,
  cuenta_archivo  text,                         -- cuenta de cobro firmada (opcional)
  cuenta_nombre   text,
  estado          text not null default 'pendiente' check (estado in ('pendiente', 'aprobada', 'pagada', 'rechazada')),
  respuesta       text,
  decidio         text,
  decidido        timestamptz,
  pagado          timestamptz
);
create index if not exists cuentas_cobro_email_idx on public.cuentas_cobro (lower(email));
alter table public.cuentas_cobro enable row level security;

create or replace function public.cc_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select public.es_dueno() or public.es_gerente_general()
      or (public.es_permitido() and public.mis_modulos('editar') && array['con', 'gh'])
$$;
grant execute on function public.cc_admin() to authenticated;

drop policy if exists "cc_ver" on public.cuentas_cobro;
drop policy if exists "cc_crear" on public.cuentas_cobro;
drop policy if exists "cc_editar_propia" on public.cuentas_cobro;
drop policy if exists "cc_decidir" on public.cuentas_cobro;
drop policy if exists "cc_borrar" on public.cuentas_cobro;
create policy "cc_ver" on public.cuentas_cobro for select to authenticated
  using (lower(email) = public.mi_email() or public.cc_admin());
create policy "cc_crear" on public.cuentas_cobro for insert to authenticated
  with check (lower(email) = public.mi_email() and estado = 'pendiente' and decidio is null and (public.es_permitido() or public.es_dueno()));
create policy "cc_editar_propia" on public.cuentas_cobro for update to authenticated
  using (lower(email) = public.mi_email() and estado in ('pendiente', 'rechazada'))
  with check (lower(email) = public.mi_email() and estado = 'pendiente' and decidio is null);
create policy "cc_decidir" on public.cuentas_cobro for update to authenticated
  using (public.cc_admin()) with check (public.cc_admin());
create policy "cc_borrar" on public.cuentas_cobro for delete to authenticated
  using (public.es_dueno() or (lower(email) = public.mi_email() and estado = 'pendiente'));
grant select, insert, update, delete on public.cuentas_cobro to authenticated;

-- Archivos: se agrega la carpeta "cobros" (cada quien la suya; los administradores de cuentas leen todas)
create or replace function public.puede_archivo(ruta text, escribir boolean) returns boolean
language sql stable security definer set search_path = public as $$
  select public.es_dueno() or (public.es_permitido() and case split_part(ruta, '/', 1)
    when 'gh'  then case when escribir then 'gh' = any(public.mis_modulos('editar'))
                         else 'gh' = any(public.mis_modulos('leer'))
                              or split_part(ruta, '/', 2) in ('reglamento-ips', 'reglamento-lab') end
    when 'mkt' then case when escribir then 'mkt' = any(public.mis_modulos('editar'))
                         else public.mis_modulos('leer') && array['mkt', 'gh']
                              or (split_part(ruta, '/', 2) like 'inversion%' and public.mis_modulos('leer') && array['con', 'fac']) end
    when 'con' then case when escribir then 'con' = any(public.mis_modulos('editar'))
                         else 'con' = any(public.mis_modulos('leer')) end
    when 'fac' then case when escribir then 'fac' = any(public.mis_modulos('editar'))
                         else public.mis_modulos('leer') && array['fac', 'con'] end
    when 'ips' then case when escribir then 'ips' = any(public.mis_modulos('editar'))
                         else 'ips' = any(public.mis_modulos('leer'))
                              or split_part(ruta, '/', 2) = 'estandares' end
    when 'incapacidades' then split_part(ruta, '/', 2) = public.mi_carpeta()
                         or (case when escribir then 'gh' = any(public.mis_modulos('editar'))
                                  else 'gh' = any(public.mis_modulos('leer')) end)
    when 'cobros' then split_part(ruta, '/', 2) = public.mi_carpeta()
                         or (not escribir and public.cc_admin())
    else false end)
  or (split_part(ruta, '/', 1) = 'cobros' and not escribir and public.es_gerente_general())
$$;
notify pgrst, 'reload schema';

-- Soporte de lo que se cobra: reporte de Dentalink (producción/recaudo del profesional) y el cálculo
alter table public.cuentas_cobro add column if not exists reporte text;
alter table public.cuentas_cobro add column if not exists reporte_nombre text;
alter table public.cuentas_cobro add column if not exists base_valor numeric;
alter table public.cuentas_cobro add column if not exists base_tipo text;
alter table public.cuentas_cobro add column if not exists porcentaje numeric;
notify pgrst, 'reload schema';
