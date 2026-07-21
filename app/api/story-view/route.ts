import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
export async function POST(request:Request){
  const body=await request.json().catch(()=>null);if(!body||typeof body.storyId!=="string"||typeof body.sessionId!=="string")return NextResponse.json({success:false},{status:400});
  const hash=createHash("sha256").update(`${process.env.TURNSTILE_SECRET_KEY??"view"}:${body.sessionId}`).digest("hex");const supabase=await createClient();
  const {data,error}=await supabase.rpc("record_story_view",{p_story_id:body.storyId,p_session_hash:hash});if(error)return NextResponse.json({success:false},{status:400});return NextResponse.json({success:true,recorded:data});
}
