import Image from "next/image";
import Link from "next/link";
import type { StorySummary } from "@/lib/data";

const releaseLabels: Record<string,string> = { ongoing: "Đang phát hành", completed: "Hoàn thành", hiatus: "Tạm ngưng", unknown: "Chưa rõ" };
export function StoryCard({ story }: { story: StorySummary }) {
  const coverUrl = story.cover_path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/story-covers/${story.cover_path}` : null;
  return <Link className="story-card" href={`/truyen/${story.slug}`}><div className="cover plum">{coverUrl ? <Image src={coverUrl} alt={`Poster ${story.title}`} fill sizes="(max-width: 600px) 100vw, (max-width: 1100px) 50vw, 25vw"/> : <><span>{story.title.slice(0,2).toUpperCase()}</span><small>ÁNH TRĂNG SÁNG</small></>}</div><div className="story-info"><span className="status">{releaseLabels[story.release_status] ?? "Chưa rõ"}</span><h3>{story.title}</h3><p>{story.author_name}</p>{story.rating_count > 0 && <div className="rating"><b>★ {Number(story.rating_average).toFixed(1)}</b><span>({story.rating_count} lượt chấm · {story.review_count} bài đánh giá)</span></div>}</div></Link>;
}
