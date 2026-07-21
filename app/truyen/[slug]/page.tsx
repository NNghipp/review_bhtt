import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStory } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { saveReview, submitReportAction as submitReport, toggleHelpful } from "@/app/actions/content";
import { HelpfulButton, LiveRating, ReviewComposer, StoryStateControls } from "@/components/story-interactions";
import { StoryViewTracker } from "@/components/story-view-tracker";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const story = await getStory(slug);
  if (!story) return { title: "Không tìm thấy truyện", robots: { index: false, follow: false } };
  return { title: story.title, description: story.summary, alternates: { canonical: `/truyen/${story.slug}` }, openGraph: { title: story.title, description: story.summary, type: "book" } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const story: any = await getStory(slug); if (!story) notFound();
  const stats = story.story_public_stats; const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser();
  let initialScore = 0; let initialFavorite = false; let initialStatus: string | null = null; const helpfulSet = new Set<string>();
  if (user) {
    const reviewIds = story.reviews.map((review: any) => review.id);
    const [{ data: rating }, { data: votes }, { data: storyState }] = await Promise.all([
      supabase.from("ratings").select("score").eq("story_id", story.id).eq("user_id", user.id).maybeSingle(),
      reviewIds.length ? supabase.from("review_helpful_votes").select("review_id").eq("user_id", user.id).in("review_id", reviewIds) : Promise.resolve({ data: [] }),
      supabase.from("user_story_states").select("reading_status,is_favorite").eq("story_id", story.id).eq("user_id", user.id).maybeSingle(),
    ]);
    initialScore = rating?.score ?? 0; initialFavorite = storyState?.is_favorite ?? false; initialStatus = storyState?.reading_status ?? null;
    for (const vote of votes ?? []) helpfulSet.add(vote.review_id);
  }
  const coverUrl = story.cover_path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/story-covers/${story.cover_path}` : null;
  const average = Number(stats?.rating_average ?? 0);
  return <section className="page-wrap story-page"><StoryViewTracker storyId={story.id}/>
    <div className="story-hero"><div className="cover plum large">{coverUrl ? <img src={coverUrl} alt={`Poster ${story.title}`}/> : <><span>{story.title.slice(0,2).toUpperCase()}</span><small>ÁNH TRĂNG SÁNG</small></>}</div><div className="story-main"><h1>{story.title}</h1><p className="alt-title">{story.alternative_titles?.join(" · ")} · Tác giả {story.author_name}</p>{Number(stats?.rating_count) > 0 && <div className="score-line"><strong>{average.toFixed(1)}</strong><div><div className="aggregate-stars" style={{ "--rating-fill": `${Math.max(0, Math.min(5, average)) / 5 * 100}%` } as CSSProperties} aria-label={`${average.toFixed(1)} trên 5 sao`}>★★★★★</div><span>{stats.rating_count} lượt đánh giá</span></div></div>}<StoryStateControls storyId={story.id} initialFavorite={initialFavorite} initialStatus={initialStatus}/></div></div>
    <div className="story-content"><article><h2>Tóm tắt</h2><p>{story.summary}</p><div className="warning"><b>⚠ Cảnh báo nội dung</b><span>Vui lòng cân nhắc trước khi đọc và xem bài đánh giá.</span></div></article><LiveRating storyId={story.id} initialScore={initialScore}/></div>
    <section className="reviews"><div className="section-head"><div><h2>Bài đánh giá từ cộng đồng</h2><p>{stats?.review_count ?? 0} bài viết chia sẻ cảm nhận</p></div></div><ReviewComposer storyId={story.id} action={saveReview}/>{story.reviews.map((review: any) => <article className="review-card" key={review.id}><div className="review-author"><span className="avatar">{review.profiles?.display_name?.slice(0,2).toUpperCase()}</span><div><strong>{review.profiles?.display_name}</strong><small>@{review.profiles?.username}</small></div></div>{review.title && <h3>{review.title}</h3>}{review.has_spoiler ? <details className="spoiler"><summary>Bài đánh giá có tiết lộ nội dung</summary><p>{review.content}</p></details> : <p>{review.content}</p>}<div className="review-footer"><HelpfulButton reviewId={review.id} initialCount={review.helpful_count ?? 0} initialActive={helpfulSet.has(review.id)} action={toggleHelpful}/><details className="report-menu"><summary>⚑ Báo cáo</summary><form action={submitReport}><input type="hidden" name="targetType" value="review"/><input type="hidden" name="targetId" value={review.id}/><select name="reason"><option value="spam">Spam</option><option value="harassment">Quấy rối</option><option value="copyright">Bản quyền</option><option value="other">Lý do khác</option></select><textarea name="description"/><button>Gửi</button></form></details></div></article>)}</section>
  </section>;
}
