create type public.app_role as enum ('customer', 'business');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  company_name text,
  company_type text check (company_type in ('cafe','gym','shop','restaurant')),
  created_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Users read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "Users update own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  t text := coalesce(new.raw_user_meta_data->>'account_type', 'customer');
  ct text := new.raw_user_meta_data->>'company_type';
begin
  if t = 'business' then
    insert into public.user_roles (user_id, role) values (new.id, 'business');
    insert into public.profiles (id, company_name, company_type)
    values (new.id, left(nullif(trim(new.raw_user_meta_data->>'company_name'), ''), 200),
            case when ct in ('cafe','gym','shop','restaurant') then ct else null end);
  else
    insert into public.user_roles (user_id, role) values (new.id, 'customer');
    insert into public.profiles (id) values (new.id);
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Orders
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  channel text not null check (channel in ('retail','wholesale')),
  purchase_type text not null default 'once' check (purchase_type in ('once','subscription')),
  box_size integer not null check (box_size > 0),
  items jsonb not null,
  total numeric(10,2) not null default 0,
  full_name text not null,
  street text not null,
  postal_code text not null,
  city text not null,
  country text not null,
  created_at timestamptz not null default now()
);
create index orders_user_created_idx on public.orders (user_id, created_at desc);
grant select, insert on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "Users read own orders" on public.orders for select to authenticated using (user_id = (select auth.uid()));
create policy "Users create own orders" on public.orders for insert to authenticated with check (
  user_id = (select auth.uid()) and (
    (channel = 'retail' and (select public.has_role((select auth.uid()), 'customer')))
    or (channel = 'wholesale' and purchase_type = 'once' and (select public.has_role((select auth.uid()), 'business')))
  )
);

-- Price calculation: retail items [{flavor, qty}] at 2.50/can, box must be full (12 or 24), subscription -15%.
-- Wholesale items [{flavor, case_size, qty}]: case 24 -10%, 48 -15%, 96 -20%.
create or replace function public.compute_order_total()
returns trigger language plpgsql set search_path = public
as $$
declare
  it jsonb; q int; cs int; cans int := 0; total numeric := 0; disc numeric;
begin
  if jsonb_typeof(new.items) <> 'array' or jsonb_array_length(new.items) = 0 then
    raise exception 'Order has no items';
  end if;
  for it in select * from jsonb_array_elements(new.items) loop
    q := (it->>'qty')::int;
    if q is null or q <= 0 then raise exception 'Invalid quantity'; end if;
    if new.channel = 'retail' then
      cans := cans + q;
    else
      cs := (it->>'case_size')::int;
      disc := case cs when 24 then 0.10 when 48 then 0.15 when 96 then 0.20 else null end;
      if disc is null then raise exception 'Invalid case size'; end if;
      cans := cans + q * cs;
      total := total + q * cs * 2.50 * (1 - disc);
    end if;
  end loop;
  if new.channel = 'retail' then
    if new.box_size not in (12, 24) or cans <> new.box_size then raise exception 'Box must be full'; end if;
    total := cans * 2.50 * case when new.purchase_type = 'subscription' then 0.85 else 1 end;
  else
    new.box_size := cans;
  end if;
  new.total := round(total, 2);
  return new;
end $$;
create trigger orders_compute_total before insert on public.orders for each row execute function public.compute_order_total();

-- Subscriptions
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  order_id uuid references public.orders(id) on delete set null,
  box_size integer not null,
  items jsonb not null,
  monthly_price numeric(10,2) not null,
  status text not null default 'active' check (status in ('active','paused','canceled')),
  created_at timestamptz not null default now()
);
create index subscriptions_user_idx on public.subscriptions (user_id, created_at desc);
create index subscriptions_order_idx on public.subscriptions (order_id);
grant select, insert on public.subscriptions to authenticated;
grant update (status) on public.subscriptions to authenticated;
grant all on public.subscriptions to service_role;
alter table public.subscriptions enable row level security;
create policy "Users read own subscriptions" on public.subscriptions for select to authenticated using (user_id = (select auth.uid()));
create policy "Customers create own subscriptions" on public.subscriptions for insert to authenticated with check (
  user_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'customer'))
);
create policy "Users update own subscriptions" on public.subscriptions for update to authenticated
  using (user_id = (select auth.uid()) and status <> 'canceled') with check (user_id = (select auth.uid()));

-- Subscription price & contents always copied from its own order
create or replace function public.fill_subscription()
returns trigger language plpgsql set search_path = public
as $$
declare o record;
begin
  select * into o from public.orders where id = new.order_id and user_id = new.user_id and purchase_type = 'subscription';
  if not found then raise exception 'Subscription needs a matching order'; end if;
  new.box_size := o.box_size; new.items := o.items; new.monthly_price := o.total; new.status := 'active';
  return new;
end $$;
create trigger subscriptions_fill before insert on public.subscriptions for each row execute function public.fill_subscription();

-- Sample requests
create table public.sample_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  company_name text not null check (char_length(company_name) between 1 and 200),
  address text not null check (char_length(address) between 1 and 500),
  flavors text[] not null default '{}',
  message text check (char_length(message) <= 1000),
  created_at timestamptz not null default now()
);
create index sample_requests_user_idx on public.sample_requests (user_id, created_at desc);
grant select, insert on public.sample_requests to authenticated;
grant all on public.sample_requests to service_role;
alter table public.sample_requests enable row level security;
create policy "Businesses read own sample requests" on public.sample_requests for select to authenticated using (user_id = (select auth.uid()));
create policy "Businesses create sample requests" on public.sample_requests for insert to authenticated with check (
  user_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'business'))
);