import type { Metadata } from "next"; import { AuthForm } from "@/components/auth-form";
export const metadata:Metadata={title:"Đăng nhập",robots:{index:false,follow:false}};
export default function Page(){return <section className="auth-page"><div className="auth-art"><div className="brand-mark big">A</div><blockquote>“Mỗi câu chuyện là một cách để ta nhìn thấy chính mình rõ hơn.”</blockquote><p>Ánh Trăng Sáng Của Tôi · Thư viện cộng đồng</p></div><AuthForm mode="login"/></section>}
