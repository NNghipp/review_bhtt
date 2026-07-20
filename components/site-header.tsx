import Link from "next/link";
import { getViewer } from "@/lib/auth";
import { MoonMark } from "@/components/moon-mark";

export async function SiteHeader() {
  const viewer = await getViewer();
  const isAdmin = viewer?.profile?.role === "admin";
  const avatarUrl = viewer?.profile?.avatar_path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${viewer.profile.avatar_path}` : null;
  return <header className="site-header">
    <Link className="brand" href="/" aria-label="Ánh Trăng Sáng Của Tôi — Trang chủ"><MoonMark/><span>Ánh Trăng Sáng Của Tôi<small>NƠI MỌI NGƯỜI CHIA SẺ</small></span></Link>
    <nav className="desktop-nav"><Link href="/kham-pha">Khám phá</Link><Link href="/bang-xep-hang">Bảng xếp hạng</Link><Link href="/quy-che">Quy chế</Link>{isAdmin && <Link href="/admin">Quản trị</Link>}</nav>
    <div className="header-actions">{viewer ? <Link className="avatar-button" href="/tai-khoan/ho-so"><span className="avatar">{avatarUrl ? <img src={avatarUrl} alt=""/> : viewer.profile?.display_name?.slice(0,2).toUpperCase() ?? "AT"}</span><span>{viewer.profile?.display_name}</span></Link> : <Link className="btn ghost" href="/dang-nhap">Đăng nhập</Link>}</div>
  </header>;
}
