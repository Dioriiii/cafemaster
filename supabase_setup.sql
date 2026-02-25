-- 레시피 테이블 생성
create table public.recipes (
  id uuid default gen_random_uuid() primary key,
  category text not null,
  menu text not null,
  is_temp_only text not null,
  temp_type text not null,
  liquid_base text,
  espresso text,
  syrup text,
  flavor_base text,
  powder text,
  topping text,
  special text,
  instructions text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS(Row Level Security) 설정
-- 전체 공개 읽기 권한 (누구나 레시피 목록과 상세 내용을 볼 수 있음)
create policy "Public can view recipes"
  on public.recipes
  for select
  to public
  using (true);

-- 관리자(인증된 사용자) 쓰기 권한 설정
-- Supabase Authentication을 통해 로그인한 사용자만 데이터를 추가/수정/삭제할 수 있음
create policy "Authenticated users can insert"
  on public.recipes
  for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update"
  on public.recipes
  for update
  to authenticated
  using (true);

create policy "Authenticated users can delete"
  on public.recipes
  for delete
  to authenticated
  using (true);

-- RLS 활성화
alter table public.recipes enable row level security;
