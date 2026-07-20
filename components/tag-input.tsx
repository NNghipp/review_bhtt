"use client";

import { useState } from "react";

export function TagInput({ defaultTags = [] }: { defaultTags?: string[] }) {
  const [tags, setTags] = useState(defaultTags);
  const [value, setValue] = useState("");

  function addTag(raw: string) {
    const tag = raw.trim().replace(/\s+/g, " ");
    if (tag && !tags.some((item) => item.toLocaleLowerCase("vi") === tag.toLocaleLowerCase("vi"))) {
      setTags((current) => [...current, tag]);
    }
    setValue("");
  }

  function handleChange(next: string) {
    if (next.endsWith("  ") || next.endsWith(",")) addTag(next.slice(0, -1));
    else setValue(next);
  }

  return <div className="tag-input-wrap">
    <input type="hidden" name="tags" value={tags.join(",")} />
    <div className="tag-input-chips">
      {tags.map((tag) => <span key={tag}>{tag}<button type="button" aria-label={`Xóa thẻ ${tag}`} onClick={() => setTags(tags.filter((item) => item !== tag))}>×</button></span>)}
      <input
        value={value}
        onChange={(event) => handleChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") { event.preventDefault(); addTag(value); }
          if (event.key === "Backspace" && !value && tags.length) setTags(tags.slice(0, -1));
        }}
        onBlur={() => value.trim() && addTag(value)}
        placeholder={tags.length ? "Thêm thẻ…" : "Hiện đại  Chữa lành  Slow burn"}
        aria-label="Thẻ nội dung"
      />
    </div>
    <small>Nhấn hai lần phím cách, dấu phẩy hoặc Enter để tạo một thẻ.</small>
  </div>;
}
