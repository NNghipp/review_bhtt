# Ánh Trăng Sáng Của Tôi

Website cộng đồng khám phá, chấm điểm và viết bài đánh giá truyện bách hợp. Ứng dụng dùng Next.js App Router, Supabase PostgreSQL/Auth/Storage và được thiết kế để triển khai trên Vercel.

## Chạy local

1. Cài Node.js 22 và Supabase CLI.
2. Sao chép `.env.example` thành `.env.local`.
3. Tạo Supabase project mới hoặc chạy `supabase start`.
4. Chạy migration bằng `supabase db reset` ở local hoặc `supabase db push` với project đã liên kết.
5. Điền URL và anon key vào `.env.local`.
6. Chạy `npm install` rồi `npm run dev`.

## Cấu hình Supabase

- Bật Email/Password và yêu cầu xác minh email.
- Bật Google provider và thêm OAuth client ID/secret.
- Redirect local: `http://localhost:3000/auth/callback`.
- Redirect production: `https://<domain>/auth/callback`.
- Sau khi đăng ký tài khoản quản trị đầu tiên, chạy:

```sql
update public.profiles set role = 'admin' where username = '<username-admin>';
```

Không đưa `SUPABASE_SERVICE_ROLE_KEY` vào biến môi trường public hoặc mã client.

## Kiểm tra

```bash
npm run typecheck
npm test
npm run build
```

## Triển khai Vercel

Kết nối repository với Vercel, thêm toàn bộ biến trong `.env.example`, đặt `NEXT_PUBLIC_SITE_URL` thành domain production và cập nhật Site URL/Redirect URLs trong Supabase Auth.
