-- ════════ Directrices del CEO y del Gerente general a cualquier usuario ════════
-- El dueño, el CEO (es_dueno incluye a los directores) y el gerente general dan directrices a cualquier persona,
-- con fecha y hora límite (temporizador). Cada persona SOLO ve las suyas y responde: en proceso / cumplida + comentario.
create table if not exists public.directrices (
  id          uuid primary key default gen_random_uuid(),
  creado      timestamptz not null default now(),
  de_email    text not null default public.mi_email(),
  de_nombre   text not null default '',
  para_email  text not null,
  para_nombre text not null default '',
  titulo      text not null,
  detalle     text not null default '',
  area        text not null default '',
  prioridad   text not null default 'media' check (prioridad in ('alta', 'media', 'baja')),
  limite      timestamptz not null,
  estado      text not null default 'pendiente' check (estado in ('pendiente', 'proceso', 'cumplida')),
  respuesta   text,
  respondido  timestamptz,
  cumplido    timestamptz,
  visto       timestamptz
);
create index if not exists directrices_para_idx on public.directrices (lower(para_email));
alter table public.directrices enable row level security;

create or replace function public.puede_dirigir() returns boolean
language sql stable security definer set search_path = public as $$
  select public.es_dueno() or public.es_gerente_general()
$$;
grant execute on function public.puede_dirigir() to authenticated;

drop policy if exists "dir_ver" on public.directrices;
drop policy if exists "dir_crear" on public.directrices;
drop policy if exists "dir_editar" on public.directrices;
drop policy if exists "dir_responder" on public.directrices;
drop policy if exists "dir_borrar" on public.directrices;
create policy "dir_ver" on public.directrices for select to authenticated
  using (public.puede_dirigir() or lower(para_email) = lower(public.mi_email()));
create policy "dir_crear" on public.directrices for insert to authenticated
  with check (public.puede_dirigir() and lower(de_email) = lower(public.mi_email()));
create policy "dir_editar" on public.directrices for update to authenticated
  using (public.puede_dirigir()) with check (public.puede_dirigir());
create policy "dir_responder" on public.directrices for update to authenticated
  using (lower(para_email) = lower(public.mi_email())) with check (lower(para_email) = lower(public.mi_email()));
create policy "dir_borrar" on public.directrices for delete to authenticated
  using (public.puede_dirigir());
grant select, insert, update, delete on public.directrices to authenticated;
grant select on public.directrices to service_role;

-- Quien la recibe solo puede cambiar estado, respuesta y visto (no el texto, el plazo ni a quién va)
create or replace function public.directrices_solo_respuesta() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.puede_dirigir() then return new; end if;
  if new.titulo <> old.titulo or new.detalle <> old.detalle or new.limite <> old.limite or new.para_email <> old.para_email
     or new.de_email <> old.de_email or new.prioridad <> old.prioridad or new.area <> old.area or new.creado <> old.creado then
    raise exception 'Solo puede responder la directriz';
  end if;
  if new.estado is distinct from old.estado or new.respuesta is distinct from old.respuesta then new.respondido := now(); end if;
  if new.estado = 'cumplida' and old.estado <> 'cumplida' then new.cumplido := now(); end if;
  return new;
end $$;
drop trigger if exists directrices_solo_respuesta on public.directrices;
create trigger directrices_solo_respuesta before update on public.directrices for each row execute function public.directrices_solo_respuesta();
notify pgrst, 'reload schema';

-- Con copia por correo a otros usuarios; avisado = ya se envió el correo
alter table public.directrices add column if not exists copia text[] not null default '{}'; alter table public.directrices add column if not exists avisado boolean not null default false; grant update on public.directrices to service_role; notify pgrst, 'reload schema';


-- Observaciones entre usuarios: CUALQUIER usuario puede hacerle una observación a otro (tipo 'observacion').
-- Las directrices (tipo 'directriz') siguen siendo solo del dueño, el CEO y el gerente general.
alter table public.directrices add column if not exists tipo text not null default 'directriz';
alter table public.directrices drop constraint if exists directrices_tipo_chk;
alter table public.directrices add constraint directrices_tipo_chk check (tipo in ('directriz', 'observacion'));
drop policy if exists "dir_ver" on public.directrices;
drop policy if exists "dir_crear" on public.directrices;
drop policy if exists "dir_editar" on public.directrices;
drop policy if exists "dir_borrar" on public.directrices;
create policy "dir_ver" on public.directrices for select to authenticated
  using (public.puede_dirigir() or lower(para_email) = lower(public.mi_email()) or lower(de_email) = lower(public.mi_email()));
create policy "dir_crear" on public.directrices for insert to authenticated
  with check (lower(de_email) = lower(public.mi_email()) and (public.puede_dirigir() or (tipo = 'observacion' and public.es_permitido())));
create policy "dir_editar" on public.directrices for update to authenticated
  using (public.puede_dirigir() or lower(de_email) = lower(public.mi_email())) with check (public.puede_dirigir() or lower(de_email) = lower(public.mi_email()));
create policy "dir_borrar" on public.directrices for delete to authenticated
  using (public.puede_dirigir() or lower(de_email) = lower(public.mi_email()));
create or replace function public.directrices_solo_respuesta() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.puede_dirigir() or lower(old.de_email) = lower(public.mi_email()) then
    if new.de_email <> old.de_email or new.tipo <> old.tipo then
      if not public.puede_dirigir() then raise exception 'No se puede cambiar el autor ni el tipo'; end if;
    end if;
    return new;
  end if;
  if new.titulo <> old.titulo or new.detalle <> old.detalle or new.limite <> old.limite or new.para_email <> old.para_email
     or new.de_email <> old.de_email or new.prioridad <> old.prioridad or new.area <> old.area or new.creado <> old.creado or new.tipo <> old.tipo then
    raise exception 'Solo puede responder';
  end if;
  if new.estado is distinct from old.estado or new.respuesta is distinct from old.respuesta then new.respondido := now(); end if;
  if new.estado = 'cumplida' and old.estado <> 'cumplida' then new.cumplido := now(); end if;
  return new;
end $$;
notify pgrst, 'reload schema';

-- También dan directrices el gerente en salud (administrador de la clínica o Gerencia clínica con permiso de editar)
-- y Gestión Humana (administrador de GH o Gestión Humana con permiso de editar). Ellos ven solo las que envían y reciben;
-- el dueño, el CEO y el gerente general siguen viendo todas.
create or replace function public.puede_dar_directriz() returns boolean
language sql stable security definer set search_path = public as $$
  select public.puede_dirigir() or (public.es_permitido() and exists (
    select 1 from public.datos d, jsonb_array_elements(case when jsonb_typeof(d.valor::jsonb) = 'array' then d.valor::jsonb else '[]'::jsonb end) u
    where d.clave = 'usuarios_sistema' and lower(u->>'email') = public.mi_email() and coalesce(u->>'activo', 'true') <> 'false'
      and (u->>'rol' in ('admin', 'admin_gh') or u->'niveles'->>'gerclin' = 'editar' or u->'niveles'->>'talento' = 'editar')))
$$;
grant execute on function public.puede_dar_directriz() to authenticated;
drop policy if exists "dir_crear" on public.directrices;
create policy "dir_crear" on public.directrices for insert to authenticated
  with check (lower(de_email) = lower(public.mi_email()) and (public.puede_dar_directriz() or (tipo = 'observacion' and public.es_permitido())));
notify pgrst, 'reload schema';
