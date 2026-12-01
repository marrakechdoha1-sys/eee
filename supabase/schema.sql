-- Run this SQL in Supabase > SQL Editor.
create table if not exists public.orders (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  customer_name text not null,
  phone text not null,
  city text not null,
  address text not null,
  quantity integer not null check (quantity between 1 and 20),
  product_name text not null,
  unit_price numeric(10,2) not null check (unit_price >= 0),
  delivery_fee numeric(10,2) not null default 0 check (delivery_fee >= 0),
  total numeric(10,2) not null check (total >= 0),
  status text not null default 'new'
);

alter table public.orders enable row level security;

-- Required table-level permission for the public insert policy to work.
grant usage on schema public to anon, authenticated;
grant insert on public.orders to anon, authenticated;

-- Customers can submit an order. They cannot read, update or delete orders.
drop policy if exists "Public can submit orders" on public.orders;
create policy "Public can submit orders"
on public.orders for insert
to anon, authenticated
with check (
  quantity between 1 and 20
  and length(customer_name) >= 3
  and length(phone) >= 9
  and length(city) >= 2
  and length(address) >= 5
);

-- Store owner: view/manage orders in Supabase Dashboard > Table Editor > orders.
-- Never put the Supabase service_role key in the frontend.
