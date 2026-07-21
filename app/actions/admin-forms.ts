"use server";
import { resolveReport,setUserSuspended } from "@/app/actions/content";
export async function resolveReportForm(reportId:string,decision:string,formData:FormData){await resolveReport(reportId,decision,formData)}
export async function setUserSuspendedForm(userId:string,suspended:boolean,formData:FormData){await setUserSuspended(userId,suspended,formData)}
