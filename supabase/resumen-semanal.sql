-- Resumen semanal por correo (función resumen): cada lunes 7:00 a. m. de Colombia (12:00 UTC).
-- resumen_config guarda la clave que usa pg_cron y la fecha del último envío. Sin políticas: solo el servidor la lee.
create table if not exists public.resumen_config (id int primary key default 1, clave text not null, ultimo date);
alter table public.resumen_config enable row level security;
create extension if not exists pg_cron;
create extension if not exists pg_net;
-- (la clave real se puso al instalar; no queda en este archivo)
insert into public.resumen_config (id, clave) values (1, 'CLAVE_GENERADA') on conflict (id) do nothing;
select cron.unschedule('resumen-semanal') where exists (select 1 from cron.job where jobname = 'resumen-semanal');
select cron.schedule('resumen-semanal', '0 12 * * 1', $$
  select net.http_post(
    url := 'https://wqgzgauhwlneozeoiflt.supabase.co/functions/v1/resumen',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-clave', (select clave from public.resumen_config where id = 1)),
    body := '{}'::jsonb, timeout_milliseconds := 60000);
$$);

-- La función lee (solo lectura) los datos para armar el resumen
grant select on public.datos to service_role;
grant select on public.directores to service_role;
grant select, update on public.resumen_config to service_role;
