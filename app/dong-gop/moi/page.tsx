import type { Metadata } from "next";
import { requireViewer } from "@/lib/auth";
import { createSubmissionAction as createSubmission } from "@/app/actions/content";
import { TagInput } from "@/components/tag-input";
import { TurnstileWidget } from "@/components/turnstile-widget";

export const metadata: Metadata = { title: "Đề xuất truyện", robots: { index: false, follow: false } };

export default async function Page() {
  await requireViewer("/dong-gop/moi");
  return <section className="page-wrap form-page">
    <div className="page-title"><span className="eyebrow">ĐÓNG GÓP CỘNG ĐỒNG</span><h1>Đề xuất một truyện</h1><p>Thông tin sẽ được kiểm duyệt trước khi xuất bản.</p></div>
    <form action={createSubmission}>
      <fieldset><legend>01 · Thông tin cơ bản</legend>
        <label>Tên truyện<input name="title" required maxLength={200}/></label>
        <div className="form-grid"><label>Tác giả<input name="authorName" required maxLength={120}/></label><label>Tên khác<input name="alternativeTitles" placeholder="Phân cách bằng dấu phẩy"/></label></div>
        <label>Poster truyện<input name="cover" type="file" accept="image/jpeg,image/png,image/webp"/><small>JPEG, PNG hoặc WebP, tối đa 5 MB. Nên dùng ảnh dọc tỷ lệ 2:3.</small></label>
        <label>Tóm tắt<textarea name="summary" required minLength={20} maxLength={5000} rows={7}/></label>
      </fieldset>
      <fieldset><legend>02 · Phân loại</legend>
        <label>Tình trạng<select name="releaseStatus"><option value="ongoing">Đang cập nhật</option><option value="completed">Đã hoàn thành</option><option value="hiatus">Tạm ngưng</option><option value="unknown">Chưa rõ</option></select></label>
        <label>Thẻ nội dung<TagInput /></label>
        <label>Cảnh báo nội dung<textarea name="contentWarning" rows={4}/></label>
      </fieldset>
      <TurnstileWidget/><button className="btn primary">Gửi đề xuất</button>
    </form>
  </section>;
}
