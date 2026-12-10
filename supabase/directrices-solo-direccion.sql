-- Directrices, observaciones y tareas: solo las envían el CEO, el gerente general y el Dr. Leo (puede_dirigir()).
-- Los demás usuarios las ven y las ejecutan (responden: en proceso / cumplida), pero ya no pueden crear
-- observaciones entre compañeros. Se corre una sola vez en Supabase → SQL Editor.
drop policy if exists "dir_crear" on public.directrices;
create policy "dir_crear" on public.directrices for insert to authenticated
  with check (public.puede_dirigir() and lower(de_email) = lower(public.mi_email()));
