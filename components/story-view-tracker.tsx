"use client";
import { useEffect } from "react";
export function StoryViewTracker({storyId}:{storyId:string}){useEffect(()=>{let id=localStorage.getItem("atsct_view_session");if(!id){id=crypto.randomUUID();localStorage.setItem("atsct_view_session",id)}void fetch("/api/story-view",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({storyId,sessionId:id}),keepalive:true})},[storyId]);return null}
