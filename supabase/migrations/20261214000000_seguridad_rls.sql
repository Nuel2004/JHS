-- =====================================================================
-- Seguridad JHS Web (14-dic-2026)
-- El front deja de usar la clave service_role: a partir de aquí la base de
-- datos decide qué puede hacer cada usuario (Row Level Security).
--
-- Cómo aplicarla: Supabase → SQL Editor → pegar este archivo → Run.
-- Es idempotente: se puede ejecutar más de una vez.
-- ¡OJO! Borra TODAS las políticas RLS que hubiera en estas tablas y en
-- storage para los buckets noticias/productos/bautismos, y crea las nuevas.
-- =====================================================================

-- ---------- Funciones auxiliares ----------
create or replace function public.mi_hermano_id()
returns bigint language sql stable security definer set search_path = public as $$
  select id from public.hermanos where auth_id = auth.uid() limit 1
$$;

create or replace function public.es_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.hermanos
    where auth_id = auth.uid() and rol in ('admin', 'superadmin')
  )
$$;

create or replace function public.es_superadmin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.hermanos
    where auth_id = auth.uid() and rol = 'superadmin'
  )
$$;

-- Peticiones del servidor (service_role, SQL Editor) no pasan por estas reglas
create or replace function public.es_peticion_cliente()
returns boolean language sql stable as $$
  select current_user in ('anon', 'authenticated')
$$;

-- anon también las necesita (las políticas públicas las evalúan); para anon devuelven false/null
grant execute on function public.mi_hermano_id(), public.es_admin(), public.es_superadmin(), public.es_peticion_cliente()
  to anon, authenticated;

-- ---------- Borrar políticas antiguas ----------
do $$
declare p record;
begin
  for p in
    select schemaname, tablename, policyname from pg_policies
    where schemaname = 'public'
      and tablename in ('hermanos','productos','pedidos','noticias','procesion_estado','recorrido_puntos','pasos_gps')
  loop
    execute format('drop policy if exists %I on %I.%I', p.policyname, p.schemaname, p.tablename);
  end loop;
end $$;

alter table public.hermanos         enable row level security;
alter table public.productos        enable row level security;
alter table public.pedidos          enable row level security;
alter table public.noticias         enable row level security;
alter table public.procesion_estado enable row level security;
alter table public.recorrido_puntos enable row level security;
alter table public.pasos_gps        enable row level security;

-- ---------- hermanos ----------
-- Cada uno ve su ficha; los admin ven todas. Las altas las hacen las Edge Functions.
create policy hermanos_select on public.hermanos for select to authenticated
  using (auth_id = auth.uid() or public.es_admin());
create policy hermanos_update_propio on public.hermanos for update to authenticated
  using (auth_id = auth.uid()) with check (auth_id = auth.uid());
create policy hermanos_update_admin on public.hermanos for update to authenticated
  using (public.es_admin()) with check (public.es_admin());
create policy hermanos_delete_admin on public.hermanos for delete to authenticated
  using (public.es_superadmin());

-- Un hermano solo puede cambiar sus datos personales y su preferencia de puesto.
-- Rol: solo superadmin. Estado, cofrade, verificaciones y notas: solo admin.
-- SECURITY INVOKER a propósito: current_user tiene que ser anon/authenticated
create or replace function public.hermanos_proteger_campos()
returns trigger language plpgsql set search_path = public as $$
begin
  if not public.es_peticion_cliente() then
    return new;
  end if;

  if new.rol is distinct from old.rol and not public.es_superadmin() then
    raise exception 'Solo el superadmin puede cambiar roles';
  end if;

  if not public.es_admin() then
    if new.estado               is distinct from old.estado
    or new.es_cofrade           is distinct from old.es_cofrade
    or new.bautismo_verificado  is distinct from old.bautismo_verificado
    or new.pago_presencial      is distinct from old.pago_presencial
    or new.notas_admin          is distinct from old.notas_admin
    or new.stripe_customer_id   is distinct from old.stripe_customer_id
    or new.email                is distinct from old.email
    or new.auth_id              is distinct from old.auth_id
    or new.fecha_alta           is distinct from old.fecha_alta
    then
      raise exception 'No tienes permiso para cambiar ese dato';
    end if;
  end if;

  -- Nadie se quita a sí mismo el rol de superadmin por error desde el panel
  if old.auth_id = auth.uid() and old.rol = 'superadmin' and new.rol <> 'superadmin' then
    raise exception 'No puedes quitarte tu propio rol de superadmin';
  end if;

  return new;
end $$;

drop trigger if exists trg_hermanos_proteger_campos on public.hermanos;
create trigger trg_hermanos_proteger_campos
  before update on public.hermanos
  for each row execute function public.hermanos_proteger_campos();

-- ---------- productos ----------
create policy productos_select on public.productos for select to anon, authenticated
  using (activo or public.es_admin());
create policy productos_admin on public.productos for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

-- ---------- pedidos ----------
create policy pedidos_select on public.pedidos for select to authenticated
  using (hermano_id = public.mi_hermano_id() or public.es_admin());
create policy pedidos_insert_propio on public.pedidos for insert to authenticated
  with check (hermano_id = public.mi_hermano_id());
create policy pedidos_delete on public.pedidos for delete to authenticated
  using ((hermano_id = public.mi_hermano_id() and estado = 'pendiente') or public.es_admin());
create policy pedidos_update_admin on public.pedidos for update to authenticated
  using (public.es_admin()) with check (public.es_admin());

-- El total lo calcula la base de datos, no el navegador
-- SECURITY INVOKER a propósito: current_user tiene que ser anon/authenticated
create or replace function public.pedidos_calcular_total()
returns trigger language plpgsql set search_path = public as $$
declare v_precio numeric;
begin
  if not public.es_peticion_cliente() or public.es_admin() then
    return new;
  end if;
  if new.cantidad is null or new.cantidad < 1 or new.cantidad > 99 then
    raise exception 'Cantidad no válida';
  end if;
  select precio into v_precio from public.productos where id = new.producto_id and activo;
  if v_precio is null then
    raise exception 'Producto no disponible';
  end if;
  new.total   := v_precio * new.cantidad;
  new.estado  := 'pendiente';
  new.pago_id := null;
  return new;
end $$;

drop trigger if exists trg_pedidos_calcular_total on public.pedidos;
create trigger trg_pedidos_calcular_total
  before insert on public.pedidos
  for each row execute function public.pedidos_calcular_total();

-- ---------- noticias ----------
create policy noticias_select on public.noticias for select to anon, authenticated
  using (publicada or public.es_admin());
create policy noticias_admin on public.noticias for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

-- ---------- procesión y GPS (lectura pública, escritura admin) ----------
create policy procesion_select on public.procesion_estado for select to anon, authenticated using (true);
create policy procesion_admin  on public.procesion_estado for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

create policy recorrido_select on public.recorrido_puntos for select to anon, authenticated using (true);
create policy recorrido_admin  on public.recorrido_puntos for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

create policy pasos_select on public.pasos_gps for select to anon, authenticated using (true);
create policy pasos_admin  on public.pasos_gps for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

-- ---------- Estadísticas del panel: no para visitantes anónimos ----------
do $$
begin
  if exists (select 1 from pg_proc where proname = 'stats_admin' and pronamespace = 'public'::regnamespace) then
    execute 'revoke execute on function public.stats_admin() from public, anon';
    execute 'grant execute on function public.stats_admin() to authenticated';
  end if;
end $$;

-- ---------- Storage ----------
-- Fe de bautismo = dato sensible: bucket PRIVADO, se ve con URLs firmadas.
insert into storage.buckets (id, name, public)
values ('bautismos', 'bautismos', false)
on conflict (id) do update set public = false;

insert into storage.buckets (id, name, public) values ('noticias', 'noticias', true)
on conflict (id) do update set public = true;
insert into storage.buckets (id, name, public) values ('productos', 'productos', true)
on conflict (id) do update set public = true;

do $$
declare p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and (policyname like 'jhs_%'
           or qual       ilike any (array['%bautismos%','%noticias%','%productos%'])
           or with_check ilike any (array['%bautismos%','%noticias%','%productos%']))
  loop
    execute format('drop policy if exists %I on storage.objects', p.policyname);
  end loop;
end $$;

-- bautismos: cada hermano gestiona su carpeta (<auth_id>/...), los admin todo
create policy jhs_bautismos_select on storage.objects for select to authenticated
  using (bucket_id = 'bautismos'
         and ((storage.foldername(name))[1] = auth.uid()::text or public.es_admin()));
create policy jhs_bautismos_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'bautismos'
              and ((storage.foldername(name))[1] = auth.uid()::text or public.es_admin()));
create policy jhs_bautismos_update on storage.objects for update to authenticated
  using (bucket_id = 'bautismos'
         and ((storage.foldername(name))[1] = auth.uid()::text or public.es_admin()));
create policy jhs_bautismos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'bautismos' and public.es_admin());

-- noticias y productos: lectura pública (bucket público), escritura solo admin
create policy jhs_publicos_insert on storage.objects for insert to authenticated
  with check (bucket_id in ('noticias', 'productos') and public.es_admin());
create policy jhs_publicos_update on storage.objects for update to authenticated
  using (bucket_id in ('noticias', 'productos') and public.es_admin());
create policy jhs_publicos_delete on storage.objects for delete to authenticated
  using (bucket_id in ('noticias', 'productos') and public.es_admin());

-- ---------- Datos existentes: pasar URLs públicas de bautismo a rutas ----------
update public.hermanos
set foto_bautismo_url = substring(foto_bautismo_url from '/bautismos/(.*)$')
where foto_bautismo_url like 'http%/bautismos/%';
