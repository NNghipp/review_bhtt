import Link from "next/link";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ReviewOwnerMenu } from "@/components/review-owner-menu";

export default async function Page() {
  const viewer = await requireViewer();
  const supabase = await createClient();
  const { data } = await supabase.from("reviews").select("*,stories(title,slug)").eq("user_id", viewer.user.id).is("deleted_at", null).order("created_at", { ascending: false });
  return <section className="page-wrap">
    <div className="page-title"><h1>Bài đánh giá của tôi</h1><p>{data?.length ?? 0} bài đã đăng</p></div>
    {data?.map((review: any) => <article className="review-card owner-review-card" key={review.id}>
      <ReviewOwnerMenu reviewId={review.id}/>
      <Link href={`/truyen/${review.stories.slug}`}><strong>{review.stories.title}</strong></Link>
      {review.title && <h3>{review.title}</h3>}<p>{review.content}</p>
    </article>)}
  </section>;
}
