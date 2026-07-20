begin;
drop view if exists public.story_public_stats;
alter table public.ratings drop constraint if exists ratings_score_check;
alter table public.ratings alter column score type numeric(2,1) using score::numeric(2,1);
alter table public.ratings add constraint ratings_score_check
  check (score between 1 and 5 and mod(score * 2, 1) = 0);
create view public.story_public_stats with (security_invoker=true) as
select s.id, coalesce(round(avg(r.score)::numeric,2),0) rating_average,
  count(r.score)::bigint rating_count,
  count(distinct rv.id) filter(where rv.deleted_at is null and not rv.is_hidden)::bigint review_count
from public.stories s
left join public.ratings r on r.story_id=s.id
left join public.reviews rv on rv.story_id=s.id
group by s.id;
commit;
