-- ShopEase V2, migration 0004: the admin dashboard. From docs/specs/staff-and-admin.md.
-- Run with `npm run db:migrate`.
-- Everything else the staff and admin pages need is already allowed by migration 0003.

-- admin_dashboard: admins only. Counts are worked out in the database, from every order.
-- "Today" is the database's day (UTC on Supabase).
create function public.admin_dashboard(p_low_stock_at integer default 3)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'NOT_ALLOWED'; end if;
  if p_low_stock_at is null or p_low_stock_at < 0 then raise exception 'INVALID_QUANTITY'; end if;

  return jsonb_build_object(
    'orders_by_status', (select coalesce(jsonb_object_agg(status, n), '{}'::jsonb)
                           from (select status, count(*) as n from public.orders group by status) s),
    'orders_today', (select count(*) from public.orders where created_at >= date_trunc('day', now())),
    'revenue_cents', (select coalesce(sum(total_cents), 0) from public.orders where status <> 'cancelled'),
    'low_stock', (select coalesce(jsonb_agg(jsonb_build_object('product_id', p.id, 'name', p.name,
                                                               'quantity', coalesce(st.quantity, 0))
                                            order by coalesce(st.quantity, 0), p.name), '[]'::jsonb)
                    from public.products p left join public.product_stock st on st.product_id = p.id
                   where p.is_active and coalesce(st.quantity, 0) <= p_low_stock_at)
  );
end $$;

revoke execute on function public.admin_dashboard(integer) from public, anon, authenticated;
grant execute on function public.admin_dashboard(integer) to authenticated;
