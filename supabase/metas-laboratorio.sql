-- Metas y Recopilación del laboratorio: claves lab_taller_metas_<año>, lab_metas_emp, lab_metas_premios, lab_metas_bono
-- (módulo lab por su prefijo). El laboratorio lee su tope de inversión (lab_mkt_proy) de Marketing.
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
    when 'audc_estandares' then array['ips', 'lab', 'gh', 'mkt', 'fac', 'con']
    when 'lab_mkt_proy' then array['lab']
    else '{}'::text[]
  end
$function$
;
