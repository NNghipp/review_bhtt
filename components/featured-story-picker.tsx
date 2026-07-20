"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setFeaturedStory } from "@/app/actions/content";

type StoryOption = { id: string; title: string; author_name: string };
type FeaturedItem = { slot: number; story_id: string; stories: { title: string; author_name: string } | null };

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").toLowerCase();
}

export function FeaturedStoryPicker({ featured, stories }: { featured: FeaturedItem[]; stories: StoryOption[] }) {
  const router = useRouter();
  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [pending, startTransition] = useTransition();
  const filtered = useMemo(() => { const keyword = normalize(query.trim()); return keyword ? stories.filter((story) => normalize(`${story.title} ${story.author_name}`).includes(keyword)) : stories; }, [query, stories]);

  function choose(storyId: string) {
    if (!activeSlot) return;
    const formData = new FormData(); formData.set("storyId", storyId);
    startTransition(async () => { await setFeaturedStory(activeSlot, formData); setActiveSlot(null); setQuery(""); router.refresh(); });
  }

  return <>
    <div className="favorite-grid">
      {[1, 2, 3, 4].map((slot) => {
        const item = featured.find((entry) => entry.slot === slot);
        return <button className={`favorite-slot favorite-slot-button ${item ? "selected" : "empty-slot"}`} type="button" key={slot} onClick={() => setActiveSlot(slot)}>
          <span className="favorite-number">0{slot}</span>
          <span className="favorite-slot-art" aria-hidden="true">{item ? "♥" : "+"}</span>
          <span className="favorite-copy"><strong>{item?.stories?.title ?? "Thêm truyện yêu thích"}</strong><small>{item?.stories?.author_name ?? "Nhấn để tìm và chọn truyện"}</small><em>{item ? "Nhấn để thay đổi" : "Chọn truyện"}</em></span>
        </button>;
      })}
    </div>
    {activeSlot !== null && <div className="overlay featured-overlay" onMouseDown={() => !pending && setActiveSlot(null)}>
      <section className="modal featured-search-modal" role="dialog" aria-modal="true" aria-labelledby="featured-picker-title" onMouseDown={(event) => event.stopPropagation()}>
        <button className="modal-x" type="button" aria-label="Đóng" onClick={() => setActiveSlot(null)}>×</button>
        <span className="eyebrow">VỊ TRÍ 0{activeSlot}</span><h2 id="featured-picker-title">Tìm truyện bạn yêu thích</h2><p>Chọn một tác phẩm để giới thiệu trên hồ sơ công khai của bạn.</p>
        <label className="featured-search"><span aria-hidden="true">⌕</span><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm theo tên truyện hoặc tác giả…"/></label>
        <div className="featured-results">
          {filtered.map((story) => <button type="button" key={story.id} onClick={() => choose(story.id)} disabled={pending}><span className="mini-cover plum">{story.title.slice(0, 2).toUpperCase()}</span><span><strong>{story.title}</strong><small>{story.author_name}</small></span><b>{pending ? "…" : "Chọn"}</b></button>)}
          {filtered.length === 0 && <div className="featured-no-results">Không tìm thấy truyện phù hợp.</div>}
        </div>
      </section>
    </div>}
  </>;
}
