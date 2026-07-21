import { z } from "zod";

export const credentialsSchema = z.object({
  email: z.email("Email không hợp lệ."),
  password: z.string().min(8, "Mật khẩu phải có ít nhất 8 ký tự.").max(128),
});
export const signupSchema = credentialsSchema.extend({
  displayName: z.string().trim().min(1).max(60),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,30}$/, "Tên người dùng chỉ gồm chữ thường, số và dấu gạch dưới."),
  confirmPassword: z.string(),
}).refine((value) => value.password === value.confirmPassword, { path: ["confirmPassword"], message: "Mật khẩu xác nhận chưa trùng khớp." });
export const ratingSchema = z.object({ storyId: z.uuid(), score: z.coerce.number().min(1).max(5).refine(value => Number.isInteger(value * 2), "Điểm phải theo bước 0,5.") });
export const reviewSchema = z.object({ storyId: z.uuid(), title: z.string().trim().max(160).optional(), content: z.string().trim().min(50).max(10000), hasSpoiler: z.coerce.boolean().default(false) });
export const reportSchema = z.object({ targetType: z.enum(["story","review"]), targetId: z.uuid(), reason: z.enum(["spam","harassment","unlabeled_adult","copyright","illegal","other"]), description: z.string().trim().max(2000).optional() });
export const submissionSchema = z.object({
  title: z.string().trim().min(1).max(200), authorName: z.string().trim().min(1).max(120),
  alternativeTitles: z.string().trim().max(1000).optional(), summary: z.string().trim().min(20).max(5000),
  releaseStatus: z.enum(["ongoing","completed","hiatus","unknown"]), contentWarning: z.string().trim().max(2000).optional(), tags: z.string().trim().max(1000).optional(),
});
export type ActionResult<T = undefined> = { success: boolean; data?: T; message?: string; fieldErrors?: Record<string,string[]>; retryAfter?: number };
