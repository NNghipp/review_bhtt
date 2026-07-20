import type { Metadata } from "next";
import Link from "next/link";
import { FeaturedStoryPicker } from "@/components/featured-story-picker";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Hồ sơ của tôi", robots: { index: false, follow: false } };

export default async function Page() {
  const viewer = await requireViewer();
  const supabase = await createClient();
  const [{ data: featured }, { data: stories }, { count: reviewCount }, { count: submissionCount }] = await Promise.all([
    supabase.from("user_featured_stories").select("slot,story_id,stories(title,slug,author_name)").eq("user_id", viewer.user.id),
    supabase.from("stories").select("id,title,author_name").eq("moderation_status", "approved").order("title"),
    supabase.from("reviews").select("*", { count: "exact", head: true }).eq("user_id", viewer.user.id).is("deleted_at", null),
    supabase.from("story_submissions").select("*", { count: "exact", head: true }).eq("submitter_id", viewer.user.id),
  ]);
  const avatarUrl = viewer.profile.avatar_path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${viewer.profile.avatar_path}` : null;
  return <section className="page-wrap profile">
    <div className="profile-banner" />
    <div className="profile-head"><span className="avatar xl">{avatarUrl ? <img src={avatarUrl} alt={`Ảnh đại diện của ${viewer.profile.display_name}`}/> : viewer.profile.display_name.slice(0, 2).toUpperCase()}</span><div className="profile-info"><h1>{viewer.profile.display_name}</h1><p>@{viewer.profile.username}</p><span>{viewer.profile.bio}</span></div><div className="profile-actions"><Link className="btn outline profile-edit" href="/tai-khoan/cai-dat">Chỉnh sửa hồ sơ</Link></div></div>
    <div className="stats"><div><strong>{reviewCount ?? 0}</strong><span>Bài đánh giá</span></div><div><strong>{submissionCount ?? 0}</strong><span>Đóng góp</span></div><div><strong>{featured?.length ?? 0}/4</strong><span>Truyện nổi bật</span></div></div>
    <section className="profile-favorites"><div className="favorite-heading"><div><h2>4 truyện mình yêu thích nhất</h2><p>Nhấn vào từng ô để tìm và chọn tác phẩm xuất hiện trên hồ sơ công khai của bạn.</p></div></div><FeaturedStoryPicker featured={(featured ?? []) as any} stories={stories ?? []}/></section>
    <div className="tabs"><Link className="active" href="/tai-khoan/ho-so">Tổng quan</Link><Link href="/tai-khoan/bai-danh-gia">Bài đánh giá</Link><Link href="/tai-khoan/dong-gop">Đóng góp</Link></div>
  </section>;
}
