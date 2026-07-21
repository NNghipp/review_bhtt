import "server-only";
import { createHash } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ActionResult } from "@/lib/validation";

export const LIMITS = {
  rating:[30,3600], helpful:[60,3600], story_state:[60,3600], review:[5,3600], report:[10,86400], submission:[5,86400], upload:[20,86400]
} as const;

export async function consumeUserLimit(action:keyof typeof LIMITS):Promise<ActionResult> {
  const [limit,windowSeconds]=LIMITS[action]; const supabase=await createClient();
  const {data,error}=await supabase.rpc("consume_rate_limit",{p_action:action,p_limit:limit,p_window_seconds:windowSeconds});
  if(error)return{success:false,message:"Không thể kiểm tra giới hạn thao tác."}; const row=data?.[0];
  return row?.allowed?{success:true}:{success:false,message:"Bạn thao tác quá nhanh. Vui lòng thử lại sau.",retryAfter:row?.retry_after??60};
}

export function hashActor(value:string){return createHash("sha256").update(`${process.env.TURNSTILE_SECRET_KEY??"dev"}:${value}`).digest("hex")}

export async function consumeAnonymousLimit(actor:string,action:string,limit:number,windowSeconds:number):Promise<ActionResult>{
  if(!process.env.SUPABASE_SERVICE_ROLE_KEY)return process.env.NODE_ENV==="production"?{success:false,message:"Thiếu cấu hình bảo mật máy chủ."}:{success:true};
  const admin=createAdminClient();const actorKey=`anon:${hashActor(actor)}`;const cutoff=new Date(Date.now()-windowSeconds*1000).toISOString();
  const {count}=await admin.from("rate_limit_events").select("*",{count:"exact",head:true}).eq("actor_key",actorKey).eq("action",action).gte("created_at",cutoff);
  if((count??0)>=limit)return{success:false,message:"Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.",retryAfter:windowSeconds};
  await admin.from("rate_limit_events").insert({actor_key:actorKey,action});return{success:true};
}

export async function verifyTurnstile(token:string|undefined,remoteIp?:string):Promise<boolean>{
  const secret=process.env.TURNSTILE_SECRET_KEY;if(!secret)return process.env.NODE_ENV!=="production";
  if(!token)return false;const body=new URLSearchParams({secret,response:token});if(remoteIp)body.set("remoteip",remoteIp);
  const response=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body,cache:"no-store"});
  if(!response.ok)return false;const result=await response.json() as {success?:boolean};return result.success===true;
}
