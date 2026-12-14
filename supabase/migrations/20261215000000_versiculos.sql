-- ─────────────────────────────────────────────────────────────────────────────
-- Libro de la Palabra: versículos por colección (Ramos, Pasión, Esperanza…).
-- Lectura pública de los publicados; escritura solo admin (como noticias).
-- Cuando llegue la rama multi-hermandad, añadir cofradia_id y filtrar la RLS por él.
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.versiculos (
  id          bigint generated always as identity primary key,
  coleccion   text        not null,
  referencia  text        not null,
  texto       text        not null,
  nota        text,
  orden       integer     not null default 0,
  publicado   boolean     not null default true,
  created_at  timestamptz not null default now()
);

create index if not exists versiculos_coleccion_orden on public.versiculos (coleccion, orden);

alter table public.versiculos enable row level security;

drop policy if exists versiculos_select on public.versiculos;
create policy versiculos_select on public.versiculos for select to anon, authenticated
  using (publicado or public.es_admin());

drop policy if exists versiculos_admin on public.versiculos;
create policy versiculos_admin on public.versiculos for all to authenticated
  using (public.es_admin()) with check (public.es_admin());
