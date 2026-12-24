-- Apply to the current Parmejano Supabase schema, where orders.order_token exists.
begin;

alter table public.orders
  add column customer_auth_id uuid references auth.users(id) on delete set null;

create index orders_customer_history_idx
  on public.orders (customer_auth_id, created_at desc)
  where customer_auth_id is not null;

alter table public.orders enable row level security;

-- The owner comes from the verified session, never a client-supplied column.
create function public.set_order_customer_auth_id()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.customer_auth_id := auth.uid();
  else
    -- The foreign key clears the owner from its nested deletion trigger.
    if new.customer_auth_id is distinct from old.customer_auth_id
      and not (new.customer_auth_id is null and pg_trigger_depth() > 1) then
      raise exception 'Order ownership is immutable';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.set_order_customer_auth_id() from public;
create trigger orders_customer_auth_id
before insert or update of customer_auth_id on public.orders
for each row execute function public.set_order_customer_auth_id();

create policy "Customers read their own orders"
on public.orders for select to authenticated
using ((select auth.uid()) = customer_auth_id);

create table public.customer_saved_addresses (
  id uuid primary key default gen_random_uuid(),
  customer_auth_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  label text not null check (char_length(trim(label)) between 1 and 60),
  address text not null check (char_length(trim(address)) between 1 and 300),
  created_at timestamptz not null default now()
);
create index customer_saved_addresses_owner_idx
  on public.customer_saved_addresses (customer_auth_id, created_at desc);

alter table public.customer_saved_addresses enable row level security;
revoke all on public.customer_saved_addresses from public, anon, authenticated;
grant select, delete on public.customer_saved_addresses to authenticated;
grant insert (label, address), update (label, address)
  on public.customer_saved_addresses to authenticated;

create policy "Customers manage their own addresses"
on public.customer_saved_addresses for all to authenticated
using ((select auth.uid()) = customer_auth_id)
with check ((select auth.uid()) = customer_auth_id);

commit;
