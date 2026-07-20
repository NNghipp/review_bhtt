create extension if not exists pg_trgm;
create extension if not exists unaccent;

create type public.app_role as enum ('user','admin');
create type public.release_status as enum ('ongoing','completed','hiatus','unknown');
create type public.moderation_status as enum ('pending','changes_requested','approved','rejected','hidden');
create type public.submission_status as enum ('draft','pending','changes_requested','approved','rejected','merged');
create type public.reading_status as enum ('want_to_read','reading','completed','dropped');
create type public.report_status as enum ('open','resolved','dismissed');
create type public.report_target as enum ('story','review');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,30}$'),
  display_name text not null check (char_length(display_name) between 1 and 60),
  avatar_path text,
  bio text check (char_length(bio) <= 500),
  role public.app_role not null default 'user',
  is_suspended boolean not null default false,
  suspended_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.stories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title text not null check (char_length(title) between 1 and 200),
  alternative_titles text[] not null default '{}',
  author_name text not null check (char_length(author_name) between 1 and 120),
  summary text not null check (char_length(summary) between 20 and 5000),
  cover_path text,
  release_status public.release_status not null default 'unknown',
  moderation_status public.moderation_status not null default 'pending',
  created_by uuid references public.profiles(id) on delete set null,
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  hidden_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.story_submissions (
  id uuid primary key default gen_random_uuid(),
  submitter_id uuid not null references public.profiles(id) on delete cascade,
  story_id uuid references public.stories(id) on delete set null,
  merged_into_story_id uuid references public.stories(id) on delete set null,
  title text not null check (char_length(title) between 1 and 200),
  alternative_titles text[] not null default '{}',
  author_name text not null,
  summary text not null check (char_length(summary) between 20 and 5000),
  cover_path text,
  release_status public.release_status not null default 'unknown',
  content_warning text check (char_length(content_warning) <= 2000),
  proposed_tags text[] not null default '{}',
  status public.submission_status not null default 'draft',
  revision integer not null default 1 check (revision > 0),
  moderator_note text,
  submitted_at timestamptz,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tags (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null unique,
  type text not null check (type in ('genre','warning'))
);
create table public.story_tags (
  story_id uuid not null references public.stories(id) on delete cascade,
  tag_id bigint not null references public.tags(id) on delete cascade,
  primary key (story_id, tag_id)
);
create table public.ratings (
  story_id uuid not null references public.stories(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  score numeric(2,1) not null check (score between 1 and 5 and mod(score * 2, 1) = 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (story_id, user_id)
);
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text check (char_length(title) <= 160),
  content text not null check (char_length(content) between 50 and 10000),
  has_spoiler boolean not null default false,
  is_hidden boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (story_id, user_id)
);
create table public.review_helpful_votes (
  review_id uuid not null references public.reviews(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (review_id, user_id)
);
create table public.user_story_states (
  story_id uuid not null references public.stories(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reading_status public.reading_status,
  is_favorite boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (story_id, user_id)
);
create table public.user_featured_stories (
  user_id uuid not null references public.profiles(id) on delete cascade,
  story_id uuid not null references public.stories(id) on delete cascade,
  slot smallint not null check (slot between 1 and 4),
  primary key (user_id, slot),
  unique (user_id, story_id)
);
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type public.report_target not null,
  target_id uuid not null,
  reason text not null check (reason in ('spam','harassment','unlabeled_adult','copyright','illegal','other')),
  description text check (char_length(description) <= 2000),
  status public.report_status not null default 'open',
  decision text,
  moderator_id uuid references public.profiles(id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index reports_one_open_ticket on public.reports(reporter_id,target_type,target_id) where status = 'open';
create table public.moderation_logs (
  id bigint generated always as identity primary key,
  moderator_id uuid not null references public.profiles(id) on delete restrict,
  action text not null,
  target_type text not null,
  target_id uuid not null,
  note text,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);
create table public.story_view_events (
  id bigint generated always as identity primary key,
  story_id uuid not null references public.stories(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  session_hash text not null,
  created_at timestamptz not null default now()
);
create index story_views_recent on public.story_view_events(story_id,created_at desc);
create table public.rate_limit_events (
  id bigint generated always as identity primary key,
  actor_key text not null,
  action text not null,
  created_at timestamptz not null default now()
);
create index rate_limit_lookup on public.rate_limit_events(actor_key,action,created_at desc);

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles where id=auth.uid() and role='admin' and not is_suspended)
$$;
create or replace function public.can_write() returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and exists(select 1 from public.profiles where id=auth.uid() and not is_suspended)
$$;
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$ begin new.updated_at=now(); return new; end $$;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
create trigger stories_touch before update on public.stories for each row execute function public.touch_updated_at();
create trigger submissions_touch before update on public.story_submissions for each row execute function public.touch_updated_at();
create trigger ratings_touch before update on public.ratings for each row execute function public.touch_updated_at();
create trigger reviews_touch before update on public.reviews for each row execute function public.touch_updated_at();
create trigger states_touch before update on public.user_story_states for each row execute function public.touch_updated_at();

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
declare base_username text;
begin
  base_username := lower(regexp_replace(coalesce(new.raw_user_meta_data->>'username', split_part(new.email,'@',1)), '[^a-zA-Z0-9_]', '', 'g'));
  if char_length(base_username)<3 then base_username := 'user'; end if;
  insert into public.profiles(id,username,display_name)
  values(new.id, left(base_username,22)||'_'||substr(new.id::text,1,6), coalesce(new.raw_user_meta_data->>'display_name',new.raw_user_meta_data->>'full_name',split_part(new.email,'@',1)));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace view public.story_public_stats with (security_invoker=true) as
select s.id, coalesce(round(avg(r.score)::numeric,2),0) rating_average, count(r.score)::bigint rating_count,
  count(distinct rv.id) filter(where rv.deleted_at is null and not rv.is_hidden)::bigint review_count
from public.stories s left join public.ratings r on r.story_id=s.id left join public.reviews rv on rv.story_id=s.id
group by s.id;

create or replace function public.hot_stories(days integer default 7, result_limit integer default 20)
returns table(story_id uuid,hot_score bigint) language sql stable security invoker as $$
with cutoff as (select now()-(greatest(1,least(days,30))||' days')::interval t), scores as (
 select s.id,
  (select count(*) from public.story_view_events v,cutoff c where v.story_id=s.id and v.created_at>=c.t)+
  4*(select count(*) from public.ratings r,cutoff c where r.story_id=s.id and r.created_at>=c.t)+
  8*(select count(*) from public.reviews rv,cutoff c where rv.story_id=s.id and rv.created_at>=c.t and rv.deleted_at is null) score
 from public.stories s where s.moderation_status='approved')
select id,score::bigint from scores order by score desc limit greatest(1,least(result_limit,100));
$$;

alter table public.profiles enable row level security; alter table public.stories enable row level security;
alter table public.story_submissions enable row level security; alter table public.tags enable row level security;
alter table public.story_tags enable row level security; alter table public.ratings enable row level security;
alter table public.reviews enable row level security; alter table public.review_helpful_votes enable row level security;
alter table public.user_story_states enable row level security; alter table public.user_featured_stories enable row level security;
alter table public.reports enable row level security; alter table public.moderation_logs enable row level security;
alter table public.story_view_events enable row level security; alter table public.rate_limit_events enable row level security;

create policy profiles_public_read on public.profiles for select using (true);
create policy profiles_owner_update on public.profiles for update using (id=auth.uid() and not is_suspended) with check (id=auth.uid() and role=(select p.role from public.profiles p where p.id=auth.uid()));
create policy profiles_admin_all on public.profiles for all using (public.is_admin()) with check (public.is_admin());
create policy stories_public_read on public.stories for select using (moderation_status='approved' or public.is_admin());
create policy stories_admin_all on public.stories for all using (public.is_admin()) with check (public.is_admin());
create policy submissions_owner_read on public.story_submissions for select using (submitter_id=auth.uid() or public.is_admin());
create policy submissions_owner_insert on public.story_submissions for insert with check (submitter_id=auth.uid() and public.can_write());
create policy submissions_owner_update on public.story_submissions for update using (submitter_id=auth.uid() and status in ('draft','changes_requested') and public.can_write()) with check (submitter_id=auth.uid());
create policy submissions_admin_all on public.story_submissions for all using (public.is_admin()) with check (public.is_admin());
create policy tags_read on public.tags for select using (true); create policy tags_admin on public.tags for all using(public.is_admin()) with check(public.is_admin());
create policy story_tags_read on public.story_tags for select using(true); create policy story_tags_admin on public.story_tags for all using(public.is_admin()) with check(public.is_admin());
create policy ratings_read on public.ratings for select using(true); create policy ratings_owner on public.ratings for all using(user_id=auth.uid()) with check(user_id=auth.uid() and public.can_write());
create policy reviews_read on public.reviews for select using((not is_hidden and deleted_at is null) or user_id=auth.uid() or public.is_admin());
create policy reviews_owner on public.reviews for all using(user_id=auth.uid()) with check(user_id=auth.uid() and public.can_write());
create policy votes_read on public.review_helpful_votes for select using(true); create policy votes_owner on public.review_helpful_votes for all using(user_id=auth.uid()) with check(user_id=auth.uid() and public.can_write());
create policy states_owner on public.user_story_states for all using(user_id=auth.uid()) with check(user_id=auth.uid() and public.can_write());
create policy featured_read on public.user_featured_stories for select using(true); create policy featured_owner on public.user_featured_stories for all using(user_id=auth.uid()) with check(user_id=auth.uid() and public.can_write());
create policy reports_owner_read on public.reports for select using(reporter_id=auth.uid() or public.is_admin()); create policy reports_owner_insert on public.reports for insert with check(reporter_id=auth.uid() and public.can_write()); create policy reports_admin on public.reports for all using(public.is_admin()) with check(public.is_admin());
create policy logs_admin on public.moderation_logs for select using(public.is_admin()); create policy logs_admin_insert on public.moderation_logs for insert with check(public.is_admin());
create policy views_insert on public.story_view_events for insert with check(true); create policy views_admin_read on public.story_view_events for select using(public.is_admin());
create policy limits_service_only on public.rate_limit_events for select using(public.is_admin());

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
('avatars','avatars',true,5242880,array['image/jpeg','image/png','image/webp']),
('story-covers','story-covers',true,5242880,array['image/jpeg','image/png','image/webp']),
('submission-covers','submission-covers',false,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do nothing;
create policy avatar_public_read on storage.objects for select using(bucket_id='avatars');
create policy avatar_owner_write on storage.objects for all using(bucket_id='avatars' and auth.uid()::text=(storage.foldername(name))[1]) with check(bucket_id='avatars' and auth.uid()::text=(storage.foldername(name))[1]);
create policy story_cover_public_read on storage.objects for select using(bucket_id='story-covers');
create policy story_cover_admin_write on storage.objects for all using(bucket_id='story-covers' and public.is_admin()) with check(bucket_id='story-covers' and public.is_admin());
create policy submission_cover_owner on storage.objects for all using(bucket_id='submission-covers' and (auth.uid()::text=(storage.foldername(name))[1] or public.is_admin())) with check(bucket_id='submission-covers' and (auth.uid()::text=(storage.foldername(name))[1] or public.is_admin()));
