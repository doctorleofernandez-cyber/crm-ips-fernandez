-- Inversión de Marketing por canal (mkt_inversion / lab_mkt_inversion): la ven Contabilidad y Facturación,
-- con sus facturas (archivos mkt/inversion-*/...). Marketing ve la revisión contable (con_auditoria).
CREATE OR REPLACE FUNCTION public.lectores_extra(c text)
 RETURNS text[]
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select case c
    when 'lab_facturas'  then array['con', 'mkt']
    when 'facturas_ips'  then array['con']
    when 'fac_caja_ips'  then array['con']
    when 'fac_caja_lab'  then array['con']
    when 'fac_proveedores_lab' then array['con']
    when 'fac_ventas_ips' then array['con']
    when 'fac_empresa_ips' then array['con']
    when 'con_auditoria' then array['fac', 'mkt']
    when 'con_cierres'   then array['fac']
    when 'lab_ordenes'   then array['fac', 'mkt']
    when 'lab_procs'     then array['fac']
    when 'lab_empresa'   then array['fac', 'con']
    when 'lab_precios'   then array['fac']
    when 'mkt_cursos'    then array['gh']
    when 'gh_reglamento_ips' then array['ips', 'lab', 'gh', 'mkt', 'fac', 'con']
    when 'gh_reglamento_lab' then array['ips', 'lab', 'gh', 'mkt', 'fac', 'con']
    when 'mkt_inversion' then array['con', 'fac']
    when 'lab_mkt_inversion' then array['con', 'fac']
    else '{}'::text[]
  end
$function$
;

CREATE OR REPLACE FUNCTION public.puede_archivo(ruta text, escribir boolean)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
                         else 'ips' = any(public.mis_modulos('leer')) end
    when 'incapacidades' then split_part(ruta, '/', 2) = public.mi_carpeta()
                         or (case when escribir then 'gh' = any(public.mis_modulos('editar'))
                                  else 'gh' = any(public.mis_modulos('leer')) end)
    else false end)
$function$
;

-- Metas de la clínica (ips) ven la inversión de la clínica; el laboratorio (lab) la suya.
-- Marketing ve el tope de inversión que fija Metas (metas_mkt_tope).
CREATE OR REPLACE FUNCTION public.lectores_extra(c text)
 RETURNS text[]
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select case c
    when 'lab_facturas'  then array['con', 'mkt']
    when 'facturas_ips'  then array['con']
    when 'fac_caja_ips'  then array['con']
    when 'fac_caja_lab'  then array['con']
    when 'fac_proveedores_lab' then array['con']
    when 'fac_ventas_ips' then array['con']
    when 'fac_empresa_ips' then array['con']
    when 'con_auditoria' then array['fac', 'mkt']
    when 'con_cierres'   then array['fac']
    when 'lab_ordenes'   then array['fac', 'mkt']
    when 'lab_procs'     then array['fac']
    when 'lab_empresa'   then array['fac', 'con']
    when 'lab_precios'   then array['fac']
    when 'mkt_cursos'    then array['gh']
    when 'gh_reglamento_ips' then array['ips', 'lab', 'gh', 'mkt', 'fac', 'con']
    when 'gh_reglamento_lab' then array['ips', 'lab', 'gh', 'mkt', 'fac', 'con']
    when 'mkt_inversion' then array['con', 'fac', 'ips']
    when 'lab_mkt_inversion' then array['con', 'fac', 'lab']
    when 'metas_mkt_tope' then array['mkt']
    else '{}'::text[]
  end
$function$
;
