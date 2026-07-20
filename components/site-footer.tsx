import Link from "next/link";
import { MoonMark } from "@/components/moon-mark";
export function SiteFooter(){return <footer><Link className="brand footer-brand" href="/"><MoonMark/><span>Ánh Trăng Sáng Của Tôi</span></Link><p>Nơi mọi người cùng chia sẻ cảm nhận về những câu chuyện bách hợp mình yêu thích.</p><div><Link href="/kham-pha">Khám phá</Link><Link href="/bang-xep-hang">Bảng xếp hạng</Link><Link href="/quy-che">Quy chế</Link><Link href="/chinh-sach-rieng-tu">Riêng tư</Link></div><small>© 2026 Ánh Trăng Sáng Của Tôi</small></footer>}
