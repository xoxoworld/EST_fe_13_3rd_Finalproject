-- 스마트 장보기 · AI 냉장고 계정 동기화 테이블
-- 로그인 사용자는 본인 행만 읽고 쓸 수 있다 (RLS).

create table if not exists public.cart_items (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  amount text not null default '',
  category text not null,
  checked boolean not null default false,
  from_recipe text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists cart_items_user_id_idx on public.cart_items (user_id);

create table if not exists public.fridge_items (
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, name)
);

alter table public.cart_items enable row level security;
alter table public.fridge_items enable row level security;

create policy "cart_items_select_own" on public.cart_items
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "cart_items_insert_own" on public.cart_items
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "cart_items_update_own" on public.cart_items
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "cart_items_delete_own" on public.cart_items
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "fridge_items_select_own" on public.fridge_items
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "fridge_items_insert_own" on public.fridge_items
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "fridge_items_update_own" on public.fridge_items
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "fridge_items_delete_own" on public.fridge_items
  for delete to authenticated using ((select auth.uid()) = user_id);
