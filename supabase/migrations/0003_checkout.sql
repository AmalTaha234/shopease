-- ShopEase V2, migration 0003: roles, the rest of Row Level Security, and the four functions
-- from the API contracts in docs/technical-plan.md. Built from docs/specs/checkout-place-order.md.

-- 1. Roles ------------------------------------------------------------------------
-- Every new account gets a customer profile.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.current_role_name() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;
create function public.is_admin() returns boolean
language sql stable as $$ select coalesce(public.current_role_name() = 'admin', false) $$;
create function public.is_staff_or_admin() returns boolean
language sql stable as $$ select coalesce(public.current_role_name() in ('staff', 'admin'), false) $$;


-- 2. Row Level Security, from the permission matrix ---------------------------------
create policy "Read own profile, or any as admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "Update own profile" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());
-- Customers may change their details, never their role.
grant update (full_name, address, city) on public.profiles to authenticated;

-- Admins see inactive products too, and manage the catalogue and the shop rules.
create policy "Admins read all products" on public.products for select using (public.is_admin());
create policy "Admins manage products" on public.products
  for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage categories" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins change shop settings" on public.shop_settings
  for update using (public.is_admin()) with check (public.is_admin());
grant insert, update, delete on public.products, public.categories to authenticated;
grant update on public.shop_settings to authenticated;

-- Orders: read your own (admins read all). Created by place_order, changed by update_order_status.
create policy "Customers read own orders; admins read all" on public.orders
  for select using (user_id = auth.uid() or public.is_admin());
create policy "Read items of a visible order" on public.order_items
  for select using (exists (select 1 from public.orders o where o.id = order_id));
-- Stock has no write policy: it changes only through set_stock and place_order.

-- 3. Database functions (the API contracts) ------------------------------------

-- place_order: one transaction; prices from the database; stock locked, checked and lowered.
create function public.place_order(p_items jsonb, p_customer jsonb, p_request_id uuid)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  s public.shop_settings;
  existing public.orders;
  item jsonb;
  qty integer;
  pid bigint;
  prod record;
  subtotal integer := 0;
  shipping integer;
  new_order public.orders;
  ref text;
  chars constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  if p_request_id is null then raise exception 'INVALID_REQUEST'; end if;

  -- The same checkout sent twice returns the first order.
  select * into existing from public.orders where request_id = p_request_id;
  if found then
    return jsonb_build_object('reference', existing.reference, 'access_token', existing.access_token,
                              'total_cents', existing.total_cents);
  end if;

  select * into s from public.shop_settings;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_CART';
  end if;
  if jsonb_array_length(p_items) > s.max_lines_per_order then raise exception 'TOO_MANY_LINES'; end if;
  if (select count(distinct (x ->> 'product_id')) from jsonb_array_elements(p_items) x) <> jsonb_array_length(p_items) then
    raise exception 'DUPLICATE_PRODUCT';
  end if;

  -- Lock the stock rows in a fixed order, so two checkouts cannot both take the last item.
  perform 1 from public.product_stock
   where product_id in (select (x ->> 'product_id')::bigint from jsonb_array_elements(p_items) x)
   order by product_id for update;

  for item in select * from jsonb_array_elements(p_items) loop
    pid := (item ->> 'product_id')::bigint;
    qty := (item ->> 'quantity')::integer;
    if qty is null or qty < 1 or qty > s.max_quantity_per_item then raise exception 'INVALID_QUANTITY'; end if;
    select p.price_cents, p.is_active, coalesce(st.quantity, 0) as stock into prod
      from public.products p left join public.product_stock st on st.product_id = p.id where p.id = pid;
    if not found or not prod.is_active then raise exception 'PRODUCT_NOT_AVAILABLE'; end if;
    if prod.stock < qty then raise exception 'OUT_OF_STOCK'; end if;
    subtotal := subtotal + prod.price_cents * qty;
  end loop;

  shipping := case when subtotal >= s.free_shipping_from_cents then 0 else s.shipping_cents end;
  ref := 'SE-' || (select string_agg(substr(chars, 1 + floor(random() * length(chars))::int, 1), '')
                     from generate_series(1, 6));

  insert into public.orders (reference, user_id, request_id, customer_name, email, address, city,
                             subtotal_cents, shipping_cents, total_cents)
  values (ref, auth.uid(), p_request_id, trim(p_customer ->> 'full_name'), lower(trim(p_customer ->> 'email')),
          trim(p_customer ->> 'address'), trim(p_customer ->> 'city'), subtotal, shipping, subtotal + shipping)
  returning * into new_order;

  insert into public.order_items (order_id, product_id, product_name, unit_price_cents, quantity)
  select new_order.id, p.id, p.name, p.price_cents, (x ->> 'quantity')::integer
    from jsonb_array_elements(p_items) x join public.products p on p.id = (x ->> 'product_id')::bigint;

  update public.product_stock st set quantity = st.quantity - (x ->> 'quantity')::integer, updated_at = now()
    from jsonb_array_elements(p_items) x where st.product_id = (x ->> 'product_id')::bigint;

  return jsonb_build_object('reference', new_order.reference, 'access_token', new_order.access_token,
                            'total_cents', new_order.total_cents);
exception
  when check_violation then raise exception 'INVALID_DETAILS';
end $$;

-- get_order: the confirmation page; needs the reference AND the access token.
create function public.get_order(p_reference text, p_access_token uuid)
returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'reference', o.reference, 'status', o.status, 'created_at', o.created_at,
    'customer', jsonb_build_object('full_name', o.customer_name, 'email', o.email, 'address', o.address, 'city', o.city),
    'subtotal_cents', o.subtotal_cents, 'shipping_cents', o.shipping_cents, 'total_cents', o.total_cents,
    'items', (select jsonb_agg(jsonb_build_object('product_id', i.product_id, 'product_name', i.product_name,
                                                  'image_url', p.image_url, 'quantity', i.quantity,
                                                  'unit_price_cents', i.unit_price_cents) order by i.product_name)
              from public.order_items i join public.products p on p.id = i.product_id
              where i.order_id = o.id))
  from public.orders o where o.reference = p_reference and o.access_token = p_access_token
$$;

-- set_stock: staff and admins only; never below zero.
create function public.set_stock(p_product_id bigint, p_quantity integer)
returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_staff_or_admin() then raise exception 'NOT_ALLOWED'; end if;
  if p_quantity is null or p_quantity < 0 then raise exception 'INVALID_QUANTITY'; end if;
  insert into public.product_stock (product_id, quantity, updated_at, updated_by)
  values (p_product_id, p_quantity, now(), auth.uid())
  on conflict (product_id) do update set quantity = excluded.quantity, updated_at = now(), updated_by = auth.uid();
  return jsonb_build_object('product_id', p_product_id, 'quantity', p_quantity);
exception
  when foreign_key_violation then raise exception 'PRODUCT_NOT_FOUND';
end $$;

-- update_order_status: admins only; forward one step, or cancel before shipping (stock goes back).
create function public.update_order_status(p_order_id uuid, p_status text)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare o public.orders;
begin
  if not public.is_admin() then raise exception 'NOT_ALLOWED'; end if;
  select * into o from public.orders where id = p_order_id for update;
  if not found then raise exception 'ORDER_NOT_FOUND'; end if;
  if not ((o.status = 'placed' and p_status in ('packed', 'cancelled'))
       or (o.status = 'packed' and p_status in ('shipped', 'cancelled'))
       or (o.status = 'shipped' and p_status = 'delivered')) then
    raise exception 'INVALID_STATUS_CHANGE';
  end if;
  if p_status = 'cancelled' then
    update public.product_stock st set quantity = st.quantity + i.quantity, updated_at = now()
      from public.order_items i where i.order_id = o.id and st.product_id = i.product_id;
  end if;
  update public.orders set status = p_status, updated_at = now() where id = o.id;
  return jsonb_build_object('order_id', o.id, 'status', p_status);
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.place_order(jsonb, jsonb, uuid) to anon, authenticated;
grant execute on function public.get_order(text, uuid) to anon, authenticated;
grant execute on function public.set_stock(bigint, integer) to authenticated;
grant execute on function public.update_order_status(uuid, text) to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.is_staff_or_admin() to anon, authenticated;
grant execute on function public.current_role_name() to anon, authenticated;
