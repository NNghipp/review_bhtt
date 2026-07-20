import { createClient } from "@/lib/supabase/server";

export type StorySummary = { id:string; slug:string; title:string; author_name:string; cover_path:string|null; release_status:string; rating_average:number; rating_count:number; review_count:number };
export async function listStories(options: { query?:string; sort?:string; limit?:number } = {}): Promise<StorySummary[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return [];
  const supabase = await createClient();
  let query = supabase.from("stories").select("id,slug,title,author_name,cover_path,release_status,approved_at").eq("moderation_status","approved").limit(options.limit ?? 24);
  if (options.query) query = query.or(`title.ilike.%${options.query}%,author_name.ilike.%${options.query}%`);
  query = query.order(options.sort === "rating" ? "approved_at" : "approved_at", { ascending:false });
  const { data, error } = await query;
  if (error || !data?.length) return [];
  const { data: stats } = await supabase.from("story_public_stats").select("id,rating_average,rating_count,review_count").in("id", data.map((story) => story.id));
  const statsById = new Map((stats ?? []).map((item:any) => [item.id, item]));
  return data.map((story:any) => ({
    ...story,
    rating_average: Number(statsById.get(story.id)?.rating_average ?? 0),
    rating_count: Number(statsById.get(story.id)?.rating_count ?? 0),
    review_count: Number(statsById.get(story.id)?.review_count ?? 0),
  }));
}
export async function getStory(slug:string) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  const supabase = await createClient();
  const { data: story, error } = await supabase.from("stories").select("*").eq("slug",slug).eq("moderation_status","approved").single();
  if (error || !story) return null;
  const [{ data: stats }, { data: storyTags }, { data: rawReviews }] = await Promise.all([
    supabase.from("story_public_stats").select("*").eq("id", story.id).maybeSingle(),
    supabase.from("story_tags").select("tags(*)").eq("story_id", story.id),
    supabase.from("reviews").select("*").eq("story_id", story.id).is("deleted_at", null).eq("is_hidden", false).order("created_at", { ascending: false }),
  ]);
  const userIds = [...new Set((rawReviews ?? []).map((review:any) => review.user_id))];
  const reviewIds = (rawReviews ?? []).map((review:any) => review.id);
  const [{ data: profiles }, { data: votes }] = await Promise.all([
    userIds.length ? supabase.from("profiles").select("id,username,display_name,avatar_path").in("id", userIds) : Promise.resolve({ data: [] }),
    reviewIds.length ? supabase.from("review_helpful_votes").select("review_id").in("review_id", reviewIds) : Promise.resolve({ data: [] }),
  ]);
  const profilesById = new Map((profiles ?? []).map((profile:any) => [profile.id, profile]));
  const voteCounts = new Map<string,number>();
  for (const vote of votes ?? []) voteCounts.set(vote.review_id, (voteCounts.get(vote.review_id) ?? 0) + 1);
  const reviews = (rawReviews ?? []).map((review:any) => ({ ...review, profiles: profilesById.get(review.user_id) ?? null, helpful_count: voteCounts.get(review.id) ?? 0 }));
  return { ...story, story_public_stats: stats, story_tags: storyTags ?? [], reviews };
}
export async function getPublicProfile(username:string) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("id,username,display_name,avatar_path,bio,created_at,user_featured_stories(slot,stories(*)),reviews(*,stories(title,slug)),story_submissions(*)").eq("username",username).single();
  return data;
}
