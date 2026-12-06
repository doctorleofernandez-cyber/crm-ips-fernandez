-- ════════ Reglamento interno visible para todo el equipo ════════
-- Los documentos del reglamento interno ('gh_reglamento_ips' y 'gh_reglamento_lab') los sube Gestión Humana,
-- pero cualquier usuario del sistema los puede VER y abrir (archivos en gh/reglamento-ips/ y gh/reglamento-lab/).
-- Se puede correr más de una vez.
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
    when 'gh_reglamento_ips' then array['ips', 'lab', 'gh', 'mkt', 'fac', 'con']
    when 'gh_reglamento_lab' then array['ips', 'lab', 'gh', 'mkt', 'fac', 'con']
    else '{}'::text[]
  end
$$;

create or replace function public.puede_archivo(ruta text, escribir boolean) returns boolean
language sql stable security definer set search_path = public as $$
  select public.es_dueno() or (public.es_permitido() and case split_part(ruta, '/', 1)
    when 'gh'  then case when escribir then 'gh' = any(public.mis_modulos('editar'))
                         else 'gh' = any(public.mis_modulos('leer'))
                              or split_part(ruta, '/', 2) in ('reglamento-ips', 'reglamento-lab') end
    when 'mkt' then case when escribir then 'mkt' = any(public.mis_modulos('editar'))
                         else public.mis_modulos('leer') && array['mkt', 'gh'] end
    when 'con' then case when escribir then 'con' = any(public.mis_modulos('editar'))
                         else 'con' = any(public.mis_modulos('leer')) end
    when 'fac' then case when escribir then 'fac' = any(public.mis_modulos('editar'))
                         else public.mis_modulos('leer') && array['fac', 'con'] end
    when 'ips' then case when escribir then 'ips' = any(public.mis_modulos('editar'))
                         else 'ips' = any(public.mis_modulos('leer')) end
    when 'incapacidades' then split_part(ruta, '/', 2) = public.mi_carpeta()
                         or (case when escribir then 'gh' = any(public.mis_modulos('editar'))
                                  else 'gh' = any(public.mis_modulos('leer')) end)
    else false end)
$$;
