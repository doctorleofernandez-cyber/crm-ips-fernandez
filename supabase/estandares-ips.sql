-- Archivos de la clínica (carpeta ips/...): estándares de la IPS que se suben desde Auditoría clínica.
-- Los sube y los ve quien tiene la Clínica (y el dueño / gerente). Se puede correr más de una vez.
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
