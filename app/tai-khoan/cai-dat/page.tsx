import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import { updateProfile, uploadAvatar } from "@/app/actions/content";
import { requireViewer } from "@/lib/auth";
import { AvatarUploader } from "@/components/avatar-uploader";

export default async function Page() {
  const viewer = await requireViewer();

  return (
    <section className="page-wrap settings">
      <Link className="back" href="/tai-khoan/ho-so">← Trở về hồ sơ</Link>
      <div className="page-title">
        <h1>Cài đặt tài khoản</h1>
        <p>Quản lý thông tin công khai và phiên đăng nhập của bạn.</p>
      </div>

      <AvatarUploader action={uploadAvatar} />

      <form action={updateProfile}>
        <div className="settings-card">
          <h2>Thông tin hồ sơ</h2>
          <label>
            Tên hiển thị
            <input name="displayName" defaultValue={viewer.profile.display_name} required />
          </label>
          <label>
            Tên người dùng
            <input name="username" defaultValue={viewer.profile.username} minLength={3} maxLength={30} pattern="[a-z0-9_]+" required />
            <small>Chỉ dùng chữ thường không dấu, số và dấu gạch dưới.</small>
          </label>
          <label>
            Giới thiệu
            <textarea name="bio" rows={4} defaultValue={viewer.profile.bio ?? ""} />
          </label>
          <label>
            Email
            <input value={viewer.user.email} disabled />
          </label>
          <button className="btn primary">Lưu thay đổi</button>
        </div>
      </form>

      <section className="settings-card session-card">
        <div>
          <h2>Phiên đăng nhập</h2>
          <p>Đăng xuất khỏi tài khoản trên thiết bị này.</p>
        </div>
        <form action={signOut}>
          <button className="btn logout-button">Đăng xuất</button>
        </form>
      </section>
    </section>
  );
}
