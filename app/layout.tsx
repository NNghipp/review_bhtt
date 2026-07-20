import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Ánh Trăng Sáng Của Tôi", template: "%s | Ánh Trăng Sáng Của Tôi" },
  description: "Thư viện cộng đồng để khám phá, chấm điểm và chia sẻ bài đánh giá truyện bách hợp.",
  applicationName: "Ánh Trăng Sáng Của Tôi",
  openGraph: { siteName: "Ánh Trăng Sáng Của Tôi", locale: "vi_VN", type: "website" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body><SiteHeader/><main>{children}</main><SiteFooter/></body></html>;
}
