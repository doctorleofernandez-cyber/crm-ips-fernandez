-- ════════ Sistema de Gestión Empresas Fernández — archivos de Contabilidad ════════
-- Pegar completo en Supabase → SQL Editor → Run. Se puede correr más de una vez.
-- Requiere haber corrido antes supabase/separar-datos.sql.
--
-- Qué hace: permite que quien tiene Contabilidad suba y vea los estados financieros
-- trimestrales (carpeta con/<empresa>/<año>-T<n>/...). El dueño ya podía.
create or replace function public.puede_archivo(ruta text, escribir boolean) returns boolean
language sql stable security definer set search_path = public as $$
  select public.es_dueno() or (public.es_permitido() and case split_part(ruta, '/', 1)
    when 'gh'  then case when escribir then 'gh' = any(public.mis_modulos('editar'))
                         else 'gh' = any(public.mis_modulos('leer')) end
    when 'mkt' then case when escribir then 'mkt' = any(public.mis_modulos('editar'))
                         else public.mis_modulos('leer') && array['mkt', 'gh'] end
    when 'con' then case when escribir then 'con' = any(public.mis_modulos('editar'))
                         else 'con' = any(public.mis_modulos('leer')) end
    else false end)
$$;
grant execute on function public.puede_archivo(text, boolean) to authenticated;
