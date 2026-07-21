alter table public.profiles add column if not exists warned_at timestamptz;
alter table public.profiles add column if not exists warning_note text;

create or replace function public.consume_rate_limit(p_action text, p_limit integer, p_window_seconds integer)
returns table(allowed boolean, retry_after integer, current_count bigint)
language plpgsql security definer set search_path=public as $$
declare v_actor text; v_count bigint; v_oldest timestamptz;
begin
  if auth.uid() is null then return query select false,0,0::bigint; return; end if;
  v_actor := 'user:' || auth.uid()::text;
  delete from public.rate_limit_events where created_at < now() - interval '2 days';
  select count(*),min(created_at) into v_count,v_oldest from public.rate_limit_events
    where actor_key=v_actor and action=p_action and created_at>=now()-make_interval(secs=>greatest(1,p_window_seconds));
  if v_count>=greatest(1,p_limit) then
    return query select false,greatest(1,ceil(extract(epoch from (v_oldest+make_interval(secs=>p_window_seconds)-now())))::integer),v_count;
  else
    insert into public.rate_limit_events(actor_key,action) values(v_actor,p_action);
    return query select true,0,(v_count+1);
  end if;
end $$;
revoke all on function public.consume_rate_limit(text,integer,integer) from public,anon;
grant execute on function public.consume_rate_limit(text,integer,integer) to authenticated;

create or replace function public.record_story_view(p_story_id uuid,p_session_hash text)
returns boolean language plpgsql security definer set search_path=public as $$
begin
  if char_length(p_session_hash)<32 or not exists(select 1 from public.stories where id=p_story_id and moderation_status='approved') then return false; end if;
  if exists(select 1 from public.story_view_events where story_id=p_story_id and session_hash=p_session_hash and created_at>=now()-interval '30 minutes') then return false; end if;
  insert into public.story_view_events(story_id,user_id,session_hash) values(p_story_id,auth.uid(),p_session_hash);
  return true;
end $$;
grant execute on function public.record_story_view(uuid,text) to anon,authenticated;

create index if not exists story_view_dedupe_lookup on public.story_view_events(story_id,session_hash,created_at desc);
create index if not exists reports_admin_queue on public.reports(status,created_at desc);
create index if not exists submissions_admin_queue on public.story_submissions(status,created_at desc);
