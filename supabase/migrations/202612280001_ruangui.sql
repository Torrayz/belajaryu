-- Data akun hanya dapat diakses melalui RPC dengan identitas dari Supabase Auth.
create schema if not exists ruang_private;
revoke all on schema ruang_private from public, anon, authenticated;

create table ruang_private.members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  handle text not null default ('Pelajar ' || upper(left(gen_random_uuid()::text, 6))),
  visible boolean not null default false,
  hidden boolean not null default false,
  revision bigint not null default 0,
  study jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  constraint valid_handle check (handle ~ '^[A-Za-z0-9][A-Za-z0-9 _-]{2,23}$'),
  constraint study_size check (jsonb_typeof(study)='object' and octet_length(study::text)<=1048576)
);
create unique index ru_unique_handle on ruang_private.members (lower(handle));
create table ruang_private.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
-- Undangan satu kali, diisi hanya oleh pemilik database. Email tidak ada di klien.
create table ruang_private.admin_invite (
  singleton boolean primary key default true check (singleton),
  email text not null check (email=lower(btrim(email)) and position('@' in email)>1)
);
create table ruang_private.rounds (
  user_id uuid not null references ruang_private.members(user_id) on delete cascade,
  day date not null,
  tasks jsonb not null,
  solution jsonb not null,
  answers jsonb,
  points integer check (points between 0 and 100),
  submitted_at timestamptz,
  primary key(user_id,day)
);
create index ru_days on ruang_private.rounds (day,user_id) where points is not null;
alter table ruang_private.admin_invite enable row level security;
alter table ruang_private.members enable row level security;
alter table ruang_private.rounds enable row level security;
alter table ruang_private.admins enable row level security;
revoke all on all tables in schema ruang_private from public, anon, authenticated;

-- Tidak ada kebijakan akses tabel secara langsung, termasuk untuk pengelola.
-- Semua fungsi memakai search_path kosong dan skema eksplisit.
create function ruang_private.member_id() returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
  if u is null or not exists (
    select 1 from auth.users where id=u and email_confirmed_at is not null
    and (raw_app_meta_data->'providers' ? 'google' or raw_app_meta_data->>'provider'='google')
  ) then raise exception 'google_required' using errcode='42501'; end if;
  return u;
end $$;

create function ruang_private.today() returns date
language sql stable set search_path='' as $$
 select (now() at time zone 'Asia/Jakarta')::date
$$;
create function ruang_private.require_admin() returns void
language plpgsql security definer set search_path='' as $$
begin
 if not exists(select from ruang_private.admins where user_id=ruang_private.member_id())
 then raise exception 'admin_required' using errcode='42501'; end if;
end $$;

create function public.ru_account() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=ruang_private.member_id();
begin
 insert into ruang_private.members(user_id) values(u) on conflict(user_id) do nothing;
 -- Periksa email langsung pada identitas Google, bukan user_metadata dari klien.
 with claimed as (
  delete from ruang_private.admin_invite invite
  where exists (
   select 1 from auth.identities i join auth.users au on au.id=i.user_id
   where i.user_id=u and i.provider='google'
    and i.identity_data->>'email_verified'='true'
    and lower(i.identity_data->>'email')=invite.email
    and lower(au.email)=invite.email and au.email_confirmed_at is not null
  ) returning singleton
 )
 insert into ruang_private.admins(user_id) select u from claimed on conflict do nothing;
 return (select jsonb_build_object('handle',handle,'visible',visible,'hidden',hidden,
 'admin',exists(select from ruang_private.admins where user_id=u),
 'revision',revision,'study',study,'updated',updated_at)
 from ruang_private.members where user_id=u);
end $$;

create function public.ru_profile(p_handle text,p_visible boolean) returns void
language plpgsql security definer set search_path='' as $$
declare u uuid:=ruang_private.member_id();
begin
 update ruang_private.members set handle=btrim(p_handle),visible=p_visible where user_id=u;
 if not found then raise exception 'account_required'; end if;
end $$;

create function public.ru_sync(p_revision bigint,p_study jsonb) returns bigint
language plpgsql security definer set search_path='' as $$
declare u uuid:=ruang_private.member_id(); new_rev bigint;
begin
 if jsonb_typeof(p_study->'passed') is distinct from 'array'
    or jsonb_typeof(p_study->'labs') is distinct from 'array'
    or jsonb_typeof(p_study#>'{exam,history}') is distinct from 'array'
    or jsonb_array_length(p_study#>'{exam,history}')>30
    or jsonb_array_length(p_study->'passed')>45 or jsonb_array_length(p_study->'labs')>22
 then raise exception 'bad_study' using errcode='22023'; end if;
 update ruang_private.members set study=p_study, revision=revision+1, updated_at=now()
 where user_id=u and revision=p_revision returning revision into new_rev;
 if not found then raise exception 'revision_conflict' using errcode='P0001'; end if;
 return new_rev;
end $$;

-- Satu putaran per hari WIB. Angka diacak server dan kunci tidak dikirim sebelum penyerahan.
create function public.ru_round() returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 u uuid:=ruang_private.member_id(); d date:=ruang_private.today(); r ruang_private.rounds;
 w int:=180+floor(random()*180)::int; pad int:=8+floor(random()*16)::int;
 border int:=1+floor(random()*4)::int; gap int:=8+floor(random()*20)::int;
 col int:=100+floor(random()*100)::int; base int:=14+floor(random()*8)::int;
 multiple int:=2+floor(random()*4)::int; ok int:=7+floor(random()*13)::int;
 ratio int:=12+floor(random()*26)::int;
begin
 insert into ruang_private.rounds(user_id,day,tasks,solution) values(
  u,d,
  jsonb_build_array(
   format('Sebuah kartu memakai content-box dengan width %spx, padding %spx dan border %spx pada setiap sisi. Berapa lebar luar tanpa margin dalam px?',w,pad,border),
   format('Grid selebar %spx memiliki tiga kolom sama besar dengan gap %spx. Berapa lebar setiap kolom dalam px jika isi tidak membatasi lebarnya?',3*col+2*gap,gap),
   format('Ukuran font akar %spx. Berapa piksel panjang %srem?',base,multiple),
   format('Dari 20 peserta uji, %s berhasil tanpa bantuan. Berapa persen tingkat keberhasilan mandiri?',ok),
   format('Lebar sampul %spx dengan rasio lebar terhadap tinggi 16 banding 9. Berapa tinggi sampul dalam px?',ratio*16)
  ),jsonb_build_array(w+2*(pad+border),col,base*multiple,ok*5,ratio*9)
 ) on conflict(user_id,day) do nothing;
 select * into strict r from ruang_private.rounds where user_id=u and day=d;
 return jsonb_build_object('day',r.day,'tasks',r.tasks,'points',r.points,'answers',r.answers,
  'solution',case when r.points is not null then r.solution end);
end $$;

create function public.ru_submit(p_day date,p_answers jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=ruang_private.member_id(); r ruang_private.rounds; n int; result int:=0;
begin
 if p_day is distinct from ruang_private.today() then raise exception 'day_changed'; end if;
 select * into r from ruang_private.rounds where day=p_day and user_id=u for update;
 if not found then raise exception 'round_required'; end if;
 if r.points is not null then return public.ru_round(); end if;
 if jsonb_typeof(p_answers) is distinct from 'array' or jsonb_array_length(p_answers)<>5 then
  raise exception 'bad_answers'; end if;
 for n in 0..4 loop
   if jsonb_typeof(p_answers->n)<>'number' or (p_answers->>n) !~ '^[0-9]{1,6}$'
   then raise exception 'bad_answers'; end if;
   if (p_answers->n)=(r.solution->n) then result:=result+20; end if;
 end loop;
 update ruang_private.rounds set points=result, answers=p_answers,submitted_at=now()
 where user_id=u and day=p_day;
 return public.ru_round();
end $$;

create function public.ru_board() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=ruang_private.member_id(); d date:=ruang_private.today();
begin
 return (
 with scores as (
   select m.handle,m.user_id=u as mine,sum(r.points) as points,count(*) as attempts
   from ruang_private.members m join ruang_private.rounds r using(user_id)
   where visible and not hidden and day between d-6 and d and r.points is not null
   group by m.user_id
 ), ranked as (
   select *,dense_rank() over(order by points desc) as place from scores
 ), top_rows as (
   select * from ranked order by points desc,handle limit 50
 )
 select jsonb_build_object('today',d,'rows',coalesce((select jsonb_agg(t order by t.points desc,t.handle) from top_rows t),'[]'::jsonb),
  'mine',(select to_jsonb(a) from ranked a where a.mine),
  'history',coalesce((select jsonb_agg(jsonb_build_object('day',day,'points',points) order by day desc) from ruang_private.rounds where user_id=u and day between d-6 and d and points is not null),'[]'::jsonb))
 );
end $$;

-- Ringkasan dan moderasi. Tidak ada catatan, jawaban, draf, nama Google, atau email.
create function public.ru_admin(p_filter text default '',p_page integer default 0) returns jsonb
language plpgsql security definer set search_path='' as $$
declare d date:=ruang_private.today();
begin
 perform ruang_private.require_admin();
 if p_page is null or p_page<0 or p_page>100000 or length(p_filter)>24 then raise exception 'bad_filter'; end if;
 return (
 with stats as (
  select user_id, count(*) as rounds, round(avg(points)) as mean
  from ruang_private.rounds where day between d-6 and d and points is not null group by user_id
 ), people as (
  select m.user_id as id,handle,visible,hidden,updated_at,
   coalesce(jsonb_array_length(study->'passed'),0) as lessons,
   coalesce(jsonb_array_length(study->'labs'),0) as labs,
   coalesce(jsonb_array_length(study#>'{exam,history}'),0) as exams,
   coalesce(rounds,0) as rounds,mean
  from ruang_private.members m left join stats using(user_id)
 ), matches as (
  select * from people where strpos(lower(handle),lower(p_filter))>0
 ), shown as (
  select * from matches order by updated_at desc,id limit 25 offset p_page*25
 )
 select jsonb_build_object(
 'accounts',(select count(*) from people),
 'active',(select count(*) from people where updated_at >= now()-interval '7 days' or rounds>0),
 'exams',(select coalesce(sum(exams),0) from people),
 'rounds',(select coalesce(sum(rounds),0) from people),
 'count',(select count(*) from matches),
 'rows',coalesce((select jsonb_agg(s order by updated_at desc,id) from shown s),'[]'::jsonb))
 );
end $$;

create function public.ru_moderate(p_member uuid, p_hide boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
 perform ruang_private.require_admin();
 update ruang_private.members set hidden=p_hide where user_id=p_member;
 if not found then raise exception 'unknown_member'; end if;
end $$;

revoke all on all functions in schema ruang_private from public, anon, authenticated;
revoke all on function public.ru_account(),public.ru_profile(text,boolean),public.ru_sync(bigint,jsonb),
 public.ru_round(),public.ru_submit(date,jsonb),public.ru_board(),public.ru_admin(text,integer),
 public.ru_moderate(uuid,boolean) from public, anon, authenticated;
grant execute on function public.ru_account(),public.ru_profile(text,boolean),public.ru_sync(bigint,jsonb),
 public.ru_round(),public.ru_submit(date,jsonb),public.ru_board(),public.ru_admin(text,integer),
 public.ru_moderate(uuid,boolean) to authenticated;
