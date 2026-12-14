-- Puesta a punto (2): contabilidad en la base de datos, stock al pagar y stats solo para admin.
-- Ejecutar DESPUÉS de 20261214000000_seguridad_rls.sql (usa public.es_admin()).

-- 1) Gastos de la tienda y movimientos manuales (antes en localStorage de un solo navegador)
create table if not exists public.gastos_tienda (
  id         uuid primary key default gen_random_uuid(),
  concepto   text not null check (length(trim(concepto)) > 0),
  importe    numeric(10,2) not null check (importe > 0),
  fecha      date not null default current_date,
  categoria  text not null check (categoria in ('Material','Mantenimiento','Personal','Otros')),
  creado_por uuid default auth.uid(),
  creado_en  timestamptz not null default now()
);

create table if not exists public.movimientos_contables (
  id         uuid primary key default gen_random_uuid(),
  tipo       text not null check (tipo in ('ingreso','gasto')),
  concepto   text not null check (length(trim(concepto)) > 0),
  persona    text not null default '',
  importe    numeric(10,2) not null check (importe > 0),
  fecha      date not null default current_date,
  categoria  text not null,
  creado_por uuid default auth.uid(),
  creado_en  timestamptz not null default now()
);

alter table public.gastos_tienda        enable row level security;
alter table public.movimientos_contables enable row level security;

drop policy if exists gastos_tienda_admin on public.gastos_tienda;
create policy gastos_tienda_admin on public.gastos_tienda for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

drop policy if exists movimientos_contables_admin on public.movimientos_contables;
create policy movimientos_contables_admin on public.movimientos_contables for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

revoke all on public.gastos_tienda, public.movimientos_contables from anon;
grant select, insert, update, delete on public.gastos_tienda, public.movimientos_contables to authenticated;

-- 2) Descontar stock cuando un pedido pasa a pagado (webhook de Stripe o admin a mano)
create or replace function public.pedidos_descontar_stock()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.estado = 'pagado' and coalesce(old.estado, '') = 'pendiente' then
    update public.productos
       set stock = greatest(coalesce(stock, 0) - new.cantidad, 0)
     where id = new.producto_id;
  end if;
  return new;
end $$;

drop trigger if exists trg_pedidos_descontar_stock on public.pedidos;
create trigger trg_pedidos_descontar_stock
  after update of estado on public.pedidos
  for each row execute function public.pedidos_descontar_stock();

-- 3) stats_admin solo para administradores.
-- La función original se renombra a stats_admin_interno (sin permisos para nadie)
-- y stats_admin pasa a ser un envoltorio que comprueba el rol.
do $$
begin
  if exists (select 1 from pg_proc where proname = 'stats_admin' and pronamespace = 'public'::regnamespace)
     and not exists (select 1 from pg_proc where proname = 'stats_admin_interno' and pronamespace = 'public'::regnamespace) then
    execute 'alter function public.stats_admin() rename to stats_admin_interno';
    execute 'revoke execute on function public.stats_admin_interno() from public, anon, authenticated';
    execute $f$
      create function public.stats_admin()
      returns json language plpgsql stable security definer set search_path = public as $body$
      begin
        if not public.es_admin() then
          raise exception 'Solo administradores' using errcode = '42501';
        end if;
        return to_json(public.stats_admin_interno());
      end $body$
    $f$;
    execute 'revoke execute on function public.stats_admin() from public, anon';
    execute 'grant execute on function public.stats_admin() to authenticated';
  end if;
end $$;
