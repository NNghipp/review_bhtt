import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function getViewer() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from("profiles").select("*").eq("id",user.id).single();
  return { user, profile };
}
export async function requireViewer(returnTo = "/tai-khoan/ho-so") {
  const viewer = await getViewer();
  if (!viewer) redirect(`/dang-nhap?returnTo=${encodeURIComponent(returnTo)}`);
  return viewer;
}
export async function requireAdmin() {
  const viewer = await requireViewer("/admin");
  if (viewer.profile?.role !== "admin") redirect("/");
  return viewer;
}
export async function requireWritableViewer(returnTo="/tai-khoan/ho-so"){
  const viewer=await requireViewer(returnTo);
  if(viewer.profile?.is_suspended)redirect("/tai-khoan/cai-dat?blocked=1");
  if(!viewer.user.email_confirmed_at)redirect(`/xac-minh-email?returnTo=${encodeURIComponent(returnTo)}`);
  return viewer;
}
