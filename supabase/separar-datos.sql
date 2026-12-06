-- ════════ Sistema de Gestión Fernández — separar los datos por módulo y archivos en la nube ════════
-- Pegar completo en Supabase → SQL Editor → Run. Se puede correr más de una vez.
-- Requiere haber corrido antes supabase/esquema.sql.
-- (Ya incluye las reglas de Facturación, Caja menor y Contabilidad: es igual a correr después archivos-contabilidad.sql.)
--
-- Qué hace:
--  1) Cada persona solo ve y guarda los datos de los módulos que le asignó el dueño en
--     Ajustes → Usuarios (columnas "leer" y "editar" de la tabla permitidos).
--     El dueño ve y cambia todo. Los usuarios y sus roles solo los cambia el dueño.
--  2) Archivos en la nube (bucket privado "archivos"): documentos de las carpetas de
--     Gestión Humana y diplomas de Marketing, con las mismas reglas.

-- ── Módulos de cada persona ──
alter table public.permitidos add column if not exists leer   text[] not null default '{}';
alter table public.permitidos add column if not exists editar text[] not null default '{}';

create or replace function public.mi_email() returns text
language sql stable as $$
  select lower(coalesce(auth.jwt() ->> 'email', ''))
$$;

-- Módulos de quien entró: 'editar' = los que puede cambiar; 'leer' = los que puede ver (incluye los de editar)
create or replace function public.mis_modulos(tipo text) returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce((select case when tipo = 'editar' then p.editar else p.leer || p.editar end
                     from public.permitidos p where p.email = public.mi_email()), '{}'::text[])
$$;

-- ¿A qué módulo pertenece cada dato? (por el comienzo de su nombre)
create or replace function public.modulo_de(c text) returns text
language sql immutable as $$
  select case
    when c like 'lab\_mkt\_%' or c like 'mkt\_%'          then 'mkt'
    when c like 'gh\_%'                                    then 'gh'
    when c like 'con\_%'                                   then 'con'
    when c in ('facturas_ips', 'lab_facturas') or c like 'fac\_%' then 'fac'
    when c like 'lab\_%'                                   then 'lab'
    when c like 'metas\_%' or c like 'taller\_%' or c like 'audc\_%' then 'ips'
    when c like 'apariencia\_%'                            then 'personal'
    when c in ('usuarios_sistema', 'permisos_roles', 'correos_sistema', 'config_clinica') then 'sistema'
    else 'comun'
  end
$$;

-- Datos que otros módulos necesitan VER (por ejemplo, Contabilidad revisa las facturas)
create or replace function public.lectores_extra(c text) returns text[]
language sql immutable as $$
  select case c
    when 'lab_facturas'  then array['con', 'mkt']
    when 'facturas_ips'  then array['con']
    when 'fac_caja_ips'  then array['con']
    when 'fac_caja_lab'  then array['con']
    when 'fac_proveedores_lab' then array['con']
    when 'fac_ventas_ips' then array['con']
    when 'fac_empresa_ips' then array['con']
    when 'con_auditoria' then array['fac']
    when 'con_cierres'   then array['fac']
    when 'lab_ordenes'   then array['fac', 'mkt']
    when 'lab_procs'     then array['fac']
    when 'lab_empresa'   then array['fac', 'con']
    when 'lab_precios'   then array['fac']
    when 'mkt_cursos'    then array['gh']
    else '{}'::text[]
  end
$$;

-- Datos que otros módulos también pueden CAMBIAR
create or replace function public.escritores_extra(c text) returns text[]
language sql immutable as $$
  select case c
    when 'lab_ordenes'     then array['fac']        -- Facturación marca los trabajos facturados
    when 'lab_empresa'     then array['fac']
    when 'lab_precios'     then array['fac']
    when 'config_clinica'  then array['ajustes']    -- quien administra Ajustes de su módulo
    when 'correos_sistema' then array['ajustes']
    else '{}'::text[]
  end
$$;

create or replace function public.puede_leer(c text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.es_dueno() or (public.es_permitido() and (
       public.modulo_de(c) in ('sistema', 'comun')
    or (public.modulo_de(c) = 'personal' and c = 'apariencia_' || public.mi_email())
    or public.modulo_de(c) = any(public.mis_modulos('leer'))
    or public.lectores_extra(c) && public.mis_modulos('leer')
  ))
$$;

create or replace function public.puede_escribir(c text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.es_dueno() or (public.es_permitido() and (
       public.modulo_de(c) = 'comun'
    or (public.modulo_de(c) = 'personal' and c = 'apariencia_' || public.mi_email())
    or (public.modulo_de(c) not in ('sistema', 'personal') and public.modulo_de(c) = any(public.mis_modulos('editar')))
    or public.escritores_extra(c) && public.mis_modulos('editar')
  ))
$$;

-- Reglas de la tabla de datos (reemplazan las de esquema.sql)
drop policy if exists "datos_leer"    on public.datos;
drop policy if exists "datos_crear"   on public.datos;
drop policy if exists "datos_cambiar" on public.datos;
drop policy if exists "datos_borrar"  on public.datos;
create policy "datos_leer"    on public.datos for select to authenticated using (public.puede_leer(clave));
create policy "datos_crear"   on public.datos for insert to authenticated with check (public.puede_escribir(clave));
create policy "datos_cambiar" on public.datos for update to authenticated using (public.puede_escribir(clave)) with check (public.puede_escribir(clave));
create policy "datos_borrar"  on public.datos for delete to authenticated using (public.puede_escribir(clave));

-- Nombres del personal (sin salarios ni datos personales) para marcar asistentes en Marketing
create or replace function public.personal_basico() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when public.es_dueno() or public.mis_modulos('leer') && array['mkt', 'gh'] then
    coalesce((
      select jsonb_agg(jsonb_build_object('id', e ->> 'id', 'nombre', e ->> 'nombre', 'espacio', e ->> 'espacio', 'estado', e ->> 'estado'))
        from public.datos d,
             jsonb_array_elements(case when d.valor ~ '^\s*\[' then d.valor::jsonb else '[]'::jsonb end) e
       where d.clave = 'gh_empleados'
    ), '[]'::jsonb)
  else '[]'::jsonb end
$$;

grant execute on function public.mi_email(), public.mis_modulos(text), public.modulo_de(text),
  public.lectores_extra(text), public.escritores_extra(text), public.puede_leer(text),
  public.puede_escribir(text), public.personal_basico() to authenticated;

-- ════════ 2) ARCHIVOS EN LA NUBE ════════
-- Carpeta privada "archivos" (hasta 10 MB por archivo). Rutas:
--   gh/<empleado>/...       documentos de la carpeta del empleado (Gestión Humana)
--   mkt/diplomas/...        diplomas subidos desde Marketing (los ve también Gestión Humana)
insert into storage.buckets (id, name, public, file_size_limit)
values ('archivos', 'archivos', false, 10485760)
on conflict (id) do update set public = false, file_size_limit = 10485760;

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
    else false end)
$$;
grant execute on function public.puede_archivo(text, boolean) to authenticated;

drop policy if exists "archivos_ver"     on storage.objects;
drop policy if exists "archivos_subir"   on storage.objects;
drop policy if exists "archivos_cambiar" on storage.objects;
drop policy if exists "archivos_borrar"  on storage.objects;
create policy "archivos_ver"     on storage.objects for select to authenticated using (bucket_id = 'archivos' and public.puede_archivo(name, false));
create policy "archivos_subir"   on storage.objects for insert to authenticated with check (bucket_id = 'archivos' and public.puede_archivo(name, true));
create policy "archivos_cambiar" on storage.objects for update to authenticated using (bucket_id = 'archivos' and public.puede_archivo(name, true)) with check (bucket_id = 'archivos' and public.puede_archivo(name, true));
create policy "archivos_borrar"  on storage.objects for delete to authenticated using (bucket_id = 'archivos' and public.puede_archivo(name, true));
