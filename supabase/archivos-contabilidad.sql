-- ════════ Sistema de Gestión Empresas Fernández — Contabilidad y Caja menor ════════
-- Pegar completo en Supabase → SQL Editor → Run. Se puede correr más de una vez.
-- Requiere haber corrido antes supabase/separar-datos.sql.
--
-- Qué hace:
--  1) Quien tiene Contabilidad puede subir y ver los estados financieros (carpeta con/...).
--  2) La caja menor (datos fac_caja_ips y fac_caja_lab) queda en el módulo de Facturación: solo la ven
--     Facturación y Contabilidad. Sus soportes van a la carpeta fac/...

create or replace function public.modulo_de(c text) returns text
language sql immutable as $$
  select case
    when c like 'lab\_mkt\_%' or c like 'mkt\_%'          then 'mkt'
    when c like 'gh\_%'                                    then 'gh'
    when c like 'con\_%'                                   then 'con'
    when c in ('facturas_ips', 'lab_facturas') or c like 'fac\_%' then 'fac'
    when c like 'lab\_%'                                   then 'lab'
    when c like 'metas\_%' or c like 'taller\_%'           then 'ips'
    when c like 'apariencia\_%'                            then 'personal'
    when c in ('usuarios_sistema', 'permisos_roles', 'correos_sistema', 'config_clinica') then 'sistema'
    else 'comun'
  end
$$;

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
grant execute on function public.modulo_de(text), public.lectores_extra(text), public.puede_archivo(text, boolean) to authenticated;
