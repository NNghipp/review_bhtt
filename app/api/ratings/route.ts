import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ratingSchema } from "@/lib/validation";
export async function POST(request:Request){const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return NextResponse.json({success:false,message:"Vui lòng đăng nhập."},{status:401});const parsed=ratingSchema.safeParse(await request.json());if(!parsed.success)return NextResponse.json({success:false,message:"Điểm không hợp lệ."},{status:400});const {error}=await supabase.from("ratings").upsert({story_id:parsed.data.storyId,user_id:user.id,score:parsed.data.score});if(error)return NextResponse.json({success:false,message:error.message},{status:400});return NextResponse.json({success:true})}
