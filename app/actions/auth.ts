"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { credentialsSchema, signupSchema, type ActionResult } from "@/lib/validation";

export async function signIn(_:ActionResult, formData:FormData): Promise<ActionResult> {
  const parsed = credentialsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { success:false, fieldErrors:parsed.error.flatten().fieldErrors };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { success:false, message:"Email hoặc mật khẩu không chính xác." };
  redirect("/tai-khoan/ho-so");
}
export async function signUp(_:ActionResult, formData:FormData): Promise<ActionResult> {
  const parsed = signupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { success:false, fieldErrors:parsed.error.flatten().fieldErrors };
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({ email:parsed.data.email,password:parsed.data.password,options:{ emailRedirectTo:`${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,data:{username:parsed.data.username,display_name:parsed.data.displayName} } });
  if (error) return { success:false, message:error.message };
  redirect("/xac-minh-email");
}
export async function signOut() { const supabase=await createClient(); await supabase.auth.signOut(); redirect("/"); }
export async function requestPasswordReset(_:ActionResult,formData:FormData):Promise<ActionResult>{ const email=String(formData.get("email")??""); const supabase=await createClient(); await supabase.auth.resetPasswordForEmail(email,{redirectTo:`${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=/dat-lai-mat-khau`}); return {success:true,message:"Nếu email tồn tại, hướng dẫn đặt lại mật khẩu đã được gửi."}; }
export async function signInWithGoogle(){ const supabase=await createClient(); const {data}=await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:`${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`}}); if(data.url) redirect(data.url); }
export async function requestPasswordResetAction(_:ActionResult,formData:FormData){await requestPasswordReset({success:false},formData)}
