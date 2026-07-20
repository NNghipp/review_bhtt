import type { Metadata } from "next"; import { AuthForm } from "@/components/auth-form";
export const metadata:Metadata={title:"Đăng ký",robots:{index:false,follow:false}};
export default function Page(){return <section className="auth-page"><div className="auth-art"><div className="brand-mark big">A</div><blockquote>“Cùng nhau xây dựng một thư viện tử tế và đáng tin cậy.”</blockquote><p>Ánh Trăng Sáng Của Tôi · Thư viện cộng đồng</p></div><AuthForm mode="signup"/></section>}
