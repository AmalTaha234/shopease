-- ShopEase V2 database checks. Run with `npm run db:check`, or paste into the Supabase SQL Editor.
-- Everything runs inside one transaction that is rolled back at the end: nothing is saved.
-- Each check prints PASS or FAIL. Test accounts use the made-up domain check.shopease.test.
begin;

do $$
declare
  hana uuid := gen_random_uuid();
  ziad uuid := gen_random_uuid();
  tarek uuid := gen_random_uuid();
  nadine uuid := gen_random_uuid();
  customer constant jsonb := '{"full_name":"Hana Adel","email":"hana@example.com","address":"12 Nile Street, Zamalek","city":"Cairo"}';
  req uuid := gen_random_uuid();
  res jsonb;
  res2 jsonb;
  n integer;
  stock_before integer;
  fails integer := 0;
  msg text;
  dash jsonb;
  ref16 text;
  guest_count integer;

  -- (helper logic is inline below: plpgsql has no nested procedures)
begin
  insert into auth.users (id, email, raw_user_meta_data) values
    (hana, 'hana@check.shopease.test', '{"full_name":"Hana Adel"}'),
    (ziad, 'ziad@check.shopease.test', '{}'),
    (tarek, 'tarek@check.shopease.test', '{}'),
    (nadine, 'nadine@check.shopease.test', '{}');
  update public.profiles set role = 'staff' where id = tarek;
  update public.profiles set role = 'admin' where id = nadine;
  select quantity into stock_before from public.product_stock where product_id = 1;

  -- 1. A guest sees only active products
  execute 'set local role anon';
  select count(*) into n from public.products;
  execute 'reset role';
  if n = (select count(*) from public.products where is_active) then raise notice 'PASS  1 a guest sees only the % active products', n;
  else fails := fails + 1; raise notice 'FAIL  1 a guest sees % products', n; end if;

  -- 2. A guest cannot add a product
  begin
    execute 'set local role anon';
    insert into public.products (category_id, name, slug, image_url, price_cents) values (1, 'Fake', 'fake', '/x.svg', 100);
    execute 'reset role';
    fails := fails + 1; raise notice 'FAIL  2 a guest added a product';
  exception when others then
    execute 'reset role'; raise notice 'PASS  2 a guest cannot add a product';
  end;

  -- 3. Hana orders 2 x product 1 and 1 x product 9: prices from the database, free shipping
  perform set_config('request.jwt.claim.sub', hana::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', hana)::text, true);
  execute 'set local role authenticated';
  res := public.place_order('[{"product_id":1,"quantity":2},{"product_id":9,"quantity":1}]', customer, req);
  execute 'reset role';
  if (res ->> 'total_cents')::int = (select 2 * price_cents from public.products where id = 1) + (select price_cents from public.products where id = 9)
     and (select quantity from public.product_stock where product_id = 1) = stock_before - 2 then
    raise notice 'PASS  3 total % cents from database prices; stock went down by 2', res ->> 'total_cents';
  else fails := fails + 1; raise notice 'FAIL  3 order result %', res; end if;

  -- 4. The same request id returns the same order
  execute 'set local role authenticated';
  res2 := public.place_order('[{"product_id":1,"quantity":2}]', customer, req);
  execute 'reset role';
  if res2 ->> 'reference' = res ->> 'reference' then raise notice 'PASS  4 the same checkout never creates a second order';
  else fails := fails + 1; raise notice 'FAIL  4 a second order was created'; end if;

  -- 5 to 9. Errors with names
  for msg in select unnest(array[
      'OUT_OF_STOCK|[{"product_id":12,"quantity":1}]',
      'PRODUCT_NOT_AVAILABLE|[{"product_id":16,"quantity":1}]',
      'OUT_OF_STOCK|[{"product_id":4,"quantity":4}]',
      'INVALID_QUANTITY|[{"product_id":1,"quantity":11}]',
      'EMPTY_CART|[]'])
  loop
    begin
      execute 'set local role anon';
      perform public.place_order(split_part(msg, '|', 2)::jsonb, customer, gen_random_uuid());
      execute 'reset role';
      fails := fails + 1; raise notice 'FAIL  expected % for %', split_part(msg, '|', 1), split_part(msg, '|', 2);
    exception when others then
      execute 'reset role';
      if sqlerrm = split_part(msg, '|', 1) then raise notice 'PASS    % for %', sqlerrm, split_part(msg, '|', 2);
      else fails := fails + 1; raise notice 'FAIL  got % for %', sqlerrm, split_part(msg, '|', 2); end if;
    end;
  end loop;

  -- 10. Bad details are refused
  begin
    execute 'set local role anon';
    perform public.place_order('[{"product_id":1,"quantity":1}]', jsonb_set(customer, '{email}', '"nope"'), gen_random_uuid());
    execute 'reset role';
    fails := fails + 1; raise notice 'FAIL 10 an order with a bad email was saved';
  exception when others then
    execute 'reset role';
    if sqlerrm = 'INVALID_DETAILS' then raise notice 'PASS 10 INVALID_DETAILS for a bad email';
    else fails := fails + 1; raise notice 'FAIL 10 got %', sqlerrm; end if;
  end;

  -- 11. Privacy: Ziad sees none of Hana's orders
  perform set_config('request.jwt.claim.sub', ziad::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', ziad)::text, true);
  execute 'set local role authenticated';
  select count(*) into n from public.orders;
  execute 'reset role';
  if n = 0 then raise notice 'PASS 11 another customer sees none of Hana''s orders';
  else fails := fails + 1; raise notice 'FAIL 11 Ziad sees % orders', n; end if;

  -- 12. Hana cannot make herself an admin
  perform set_config('request.jwt.claim.sub', hana::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', hana)::text, true);
  begin
    execute 'set local role authenticated';
    update public.profiles set role = 'admin' where id = hana;
    execute 'reset role';
    fails := fails + 1; raise notice 'FAIL 12 a customer changed her role';
  exception when others then
    execute 'reset role'; raise notice 'PASS 12 a customer cannot change her role';
  end;

  -- 13. Staff change stock, not prices
  perform set_config('request.jwt.claim.sub', tarek::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', tarek)::text, true);
  execute 'set local role authenticated';
  perform public.set_stock(2, 7);
  update public.products set price_cents = 1 where id = 2;
  execute 'reset role';
  if (select quantity from public.product_stock where product_id = 2) = 7 and (select price_cents from public.products where id = 2) > 1 then
    raise notice 'PASS 13 staff set the stock but cannot change a price';
  else fails := fails + 1; raise notice 'FAIL 13 staff rights are wrong'; end if;

  -- 14. Stock never below zero, and customers cannot set stock
  for msg in select unnest(array['tarek|-1|INVALID_QUANTITY', 'hana|5|NOT_ALLOWED']) loop
    perform set_config('request.jwt.claim.sub', (case split_part(msg, '|', 1) when 'tarek' then tarek else hana end)::text, true);
    perform set_config('request.jwt.claims', json_build_object('sub', case split_part(msg, '|', 1) when 'tarek' then tarek else hana end)::text, true);
    begin
      execute 'set local role authenticated';
      perform public.set_stock(1, split_part(msg, '|', 2)::int);
      execute 'reset role';
      fails := fails + 1; raise notice 'FAIL 14 set_stock accepted %', msg;
    exception when others then
      execute 'reset role';
      if sqlerrm = split_part(msg, '|', 3) then raise notice 'PASS 14 % for % setting stock to %', sqlerrm, split_part(msg, '|', 1), split_part(msg, '|', 2);
      else fails := fails + 1; raise notice 'FAIL 14 got % for %', sqlerrm, msg; end if;
    end;
  end loop;

  -- 15. A guest opens an order only with its token
  execute 'set local role anon';
  res2 := public.get_order(res ->> 'reference', (res ->> 'access_token')::uuid);
  n := coalesce(jsonb_array_length(res2 -> 'items'), 0);
  res2 := public.get_order(res ->> 'reference', gen_random_uuid());
  execute 'reset role';
  if n = 2 and res2 is null then raise notice 'PASS 15 the order opens with its token, and not without it';
  else fails := fails + 1; raise notice 'FAIL 15 get_order'; end if;

  -- 16. Shipping is charged below the free-shipping amount
  execute 'set local role anon';
  res2 := public.place_order('[{"product_id":9,"quantity":1}]', customer, gen_random_uuid());
  execute 'reset role';
  if (res2 ->> 'total_cents')::int = (select price_cents from public.products where id = 9) + (select shipping_cents from public.shop_settings) then
    raise notice 'PASS 16 shipping is added below the free-shipping amount';
    ref16 := res2 ->> 'reference';
  else fails := fails + 1; raise notice 'FAIL 16 total %', res2 ->> 'total_cents'; end if;

  -- 17. Cancelling puts the stock back
  perform set_config('request.jwt.claim.sub', nadine::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', nadine)::text, true);
  execute 'set local role authenticated';
  perform public.update_order_status((select id from public.orders where reference = res ->> 'reference'), 'cancelled');
  execute 'reset role';
  if (select quantity from public.product_stock where product_id = 1) = stock_before then
    raise notice 'PASS 17 cancelling an order puts its stock back';
  else fails := fails + 1; raise notice 'FAIL 17 stock after cancel'; end if;

  -- 18. Only admins open the dashboard (migration 0004)
  -- A guest has no account: clear the signed-in user first.
  perform set_config('request.jwt.claim.sub', '', true);
  perform set_config('request.jwt.claims', '', true);
  begin
    execute 'set local role anon';
    perform public.admin_dashboard();
    execute 'reset role';
    fails := fails + 1; raise notice 'FAIL 18 a guest opened the dashboard';
  exception when others then
    execute 'reset role';
    perform set_config('request.jwt.claim.sub', tarek::text, true);
    perform set_config('request.jwt.claims', json_build_object('sub', tarek)::text, true);
    begin
      execute 'set local role authenticated';
      perform public.admin_dashboard();
      execute 'reset role';
      fails := fails + 1; raise notice 'FAIL 18 staff opened the dashboard';
    exception when others then
      execute 'reset role';
      if sqlerrm = 'NOT_ALLOWED' then raise notice 'PASS 18 guests and staff cannot open the admin dashboard';
      else fails := fails + 1; raise notice 'FAIL 18 got %', sqlerrm; end if;
    end;
  end;

  -- 19. The dashboard matches the orders and the stock
  perform set_config('request.jwt.claim.sub', nadine::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', nadine)::text, true);
  execute 'set local role authenticated';
  dash := public.admin_dashboard();
  execute 'reset role';
  if (dash -> 'orders_by_status' ->> 'placed')::int = (select count(*) from public.orders where status = 'placed')
     and (dash ->> 'revenue_cents')::int = (select coalesce(sum(total_cents), 0) from public.orders where status <> 'cancelled')
     and dash -> 'low_stock' @> '[{"product_id":4}]'
     and not dash -> 'low_stock' @> '[{"product_id":16}]' then
    raise notice 'PASS 19 the dashboard counts the orders and lists low stock (hidden products left out)';
  else fails := fails + 1; raise notice 'FAIL 19 dashboard %', dash; end if;

  -- 20. Admins change prices and hide products; staff cannot
  perform set_config('request.jwt.claim.sub', '', true);
  perform set_config('request.jwt.claims', '', true);
  execute 'set local role anon';
  select count(*) into guest_count from public.products;
  execute 'reset role';
  perform set_config('request.jwt.claim.sub', tarek::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', tarek)::text, true);
  execute 'set local role authenticated';
  update public.products set is_active = false where id = 3;
  execute 'reset role';
  perform set_config('request.jwt.claim.sub', nadine::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', nadine)::text, true);
  execute 'set local role authenticated';
  if (select is_active from public.products where id = 3) then
    update public.products set price_cents = 5500 where id = 2;
    update public.products set is_active = false where id = 3;
  end if;
  execute 'reset role';
  perform set_config('request.jwt.claim.sub', '', true);
  perform set_config('request.jwt.claims', '', true);
  execute 'set local role anon';
  select count(*) into n from public.products;
  execute 'reset role';
  if n = guest_count - 1 and (select price_cents from public.products where id = 2) = 5500 then
    raise notice 'PASS 20 the admin changed a price and hid a product; staff could not; guests see % products', n;
  else fails := fails + 1; raise notice 'FAIL 20 guests see %, price %', n, (select price_cents from public.products where id = 2); end if;

  -- 21. Orders move one step at a time
  perform set_config('request.jwt.claim.sub', nadine::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', nadine)::text, true);
  execute 'set local role authenticated';
  perform public.update_order_status((select id from public.orders where reference = ref16), 'packed');
  execute 'reset role';
  begin
    execute 'set local role authenticated';
    perform public.update_order_status((select id from public.orders where reference = ref16), 'delivered');
    execute 'reset role';
    fails := fails + 1; raise notice 'FAIL 21 a packed order jumped to delivered';
  exception when others then
    execute 'reset role';
    if sqlerrm = 'INVALID_STATUS_CHANGE' and (select status from public.orders where reference = ref16) = 'packed' then
      raise notice 'PASS 21 the admin packed an order; skipping a step is INVALID_STATUS_CHANGE';
    else fails := fails + 1; raise notice 'FAIL 21 got %', sqlerrm; end if;
  end;

  if fails = 0 then raise notice 'ALL CHECKS PASSED'; else raise notice '% CHECK(S) FAILED', fails; end if;
end $$;

rollback;
