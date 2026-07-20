"use client";

import { useRef, useState, useTransition } from "react";
import { softDeleteReview } from "@/app/actions/content";

export function ReviewOwnerMenu({ reviewId }: { reviewId: string }) {
  const menuRef = useRef<HTMLDetailsElement>(null);
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  function remove() {
    startTransition(async () => {
      await softDeleteReview(reviewId);
      setConfirming(false);
      if (menuRef.current) menuRef.current.open = false;
    });
  }

  return <>
    <details className="owner-review-menu" ref={menuRef}>
      <summary aria-label="Mở tùy chọn bài đánh giá">•••</summary>
      <div className="owner-review-popover"><button type="button" onClick={() => setConfirming(true)}>Xóa bài đánh giá</button></div>
    </details>
    {confirming && <div className="overlay" role="presentation" onMouseDown={() => !pending && setConfirming(false)}>
      <div className="modal center confirm-delete-modal" role="alertdialog" aria-modal="true" aria-labelledby={`delete-${reviewId}`} onMouseDown={(event) => event.stopPropagation()}>
        <div className="warning-icon">!</div><h2 id={`delete-${reviewId}`}>Xóa bài đánh giá?</h2>
        <p>Bài đánh giá sẽ không còn hiển thị với cộng đồng. Bạn có chắc muốn tiếp tục?</p>
        <div className="modal-actions"><button className="btn outline" type="button" onClick={() => setConfirming(false)} disabled={pending}>Giữ lại</button><button className="btn danger" type="button" onClick={remove} disabled={pending}>{pending ? "Đang xóa…" : "Xóa bài đánh giá"}</button></div>
      </div>
    </div>}
  </>;
}
