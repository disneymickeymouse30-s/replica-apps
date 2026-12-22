-- クラウド保存用スキーマ (Supabase / Postgres)。M4 で初めて使う。M1-M3 はサーバー不要。
-- 進捗は「増える方向にだけ」合流するので、同じデータを何度送っても、順番が前後しても結果は同じ。

create table players (
  id uuid primary key references auth.users(id) on delete cascade,
  tutorial_done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 主キーは (user_id, course_id)。1人1コース1行をDBで保証し、user_id の索引も兼ねる。
-- コース定義はアプリ同梱の JSON が正なので、courses テーブルは作らない。
create table course_progress (
  user_id uuid not null references players(id) on delete cascade,
  course_id text not null check (course_id ~ '^[0-9]{1,2}-[0-9]{1,2}$'),
  best_coins integer not null default 0 check (best_coins between 0 and 9999),
  tiers_done smallint not null default 0 check (tiers_done between 0 and 3),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, course_id)
);
comment on table course_progress is '行があること = クリア済み';
comment on column course_progress.tiers_done is '揃えた色コインの段階数 0-3。次に狙える段階は tiers_done + 1';

alter table players enable row level security;
alter table course_progress enable row level security;

create policy players_own on players for all to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy progress_own on course_progress for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on players, course_progress from anon;
grant select, insert, update on players, course_progress to authenticated;

-- 端末の進捗を合流させ、合流後の全進捗を返す。RLS は呼び出した本人の権限で効く。
-- p_courses: [{"course_id":"1-1","best_coins":120,"tiers_done":1}, ...]
create function merge_progress(p_tutorial_done boolean, p_courses jsonb)
returns setof course_progress
language plpgsql security invoker set search_path = public as $$
begin
  if jsonb_array_length(p_courses) > 100 then
    raise exception 'too many courses';
  end if;

  insert into players (id, tutorial_done) values (auth.uid(), p_tutorial_done)
  on conflict (id) do update
    set tutorial_done = players.tutorial_done or excluded.tutorial_done, updated_at = now();

  insert into course_progress (user_id, course_id, best_coins, tiers_done)
  select auth.uid(), c.course_id, max(c.best_coins), max(c.tiers_done)
  from jsonb_to_recordset(p_courses) as c(course_id text, best_coins integer, tiers_done smallint)
  group by c.course_id
  on conflict (user_id, course_id) do update
    set best_coins = greatest(course_progress.best_coins, excluded.best_coins),
        tiers_done = greatest(course_progress.tiers_done, excluded.tiers_done),
        updated_at = now();

  return query select * from course_progress where user_id = auth.uid() order by course_id;
end $$;

revoke execute on function merge_progress(boolean, jsonb) from public, anon;
grant execute on function merge_progress(boolean, jsonb) to authenticated;
