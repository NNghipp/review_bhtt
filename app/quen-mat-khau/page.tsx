import { requestPasswordResetAction as requestPasswordReset } from "@/app/actions/auth";
import { TurnstileWidget } from "@/components/turnstile-widget";
export default function Page(){return <section className="page-wrap form-page"><div className="page-title"><h1>Quên mật khẩu</h1><p>Nhập email để nhận liên kết đặt lại mật khẩu.</p></div><form action={requestPasswordReset.bind(null,{success:false})}><label>Email<input name="email" type="email" required/></label><TurnstileWidget/><button className="btn primary">Gửi hướng dẫn</button></form></section>}
