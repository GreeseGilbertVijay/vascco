import { after, NextRequest, NextResponse } from "next/server";
import { current, database, digest, hashPassword, mail, matches, rootEmail, support, token } from "@/lib/portal";
import { getMagazines } from "@/lib/publications";
import { verifyCaptcha } from "@/lib/recaptcha";
import { recaptchaEnabled } from "@/lib/recaptcha-config";

const error = (message:string, status=400) => NextResponse.json({message},{status});
const ok = (message="", url="") => NextResponse.json({message,url});
const staff = (role:string) => ["admin","superadmin"].includes(role);
const sessionSeconds = 31 * 24 * 60 * 60;

export async function POST(req:NextRequest) {
  if (req.headers.get("origin") !== req.nextUrl.origin && req.headers.get("sec-fetch-site") !== "same-origin")
    return error("Invalid origin",403);
  if (!req.headers.get("content-type")?.startsWith("application/json") || Number(req.headers.get("content-length")) > 20000)
    return error("Invalid request");
  try {
    const data = await req.json();
    const field = (key:string):string => typeof data[key] === "string" ? data[key].trim() : "";
    const action = field("action");
    if (!["signin","signup","forgot","reset","download","contact","role","logout"].includes(action))
      return error("Invalid action");
    if (recaptchaEnabled && !await verifyCaptcha(field("captcha"), action))
      return error("reCAPTCHA verification failed. Please try again.",403);
    const db = await database().catch(() => null);
    if (!db) return error("Database connection unavailable. Please try again later.",503);
    const {users,records,limits} = db;
    const session = req.cookies.get("vascco")?.value;
    if (action === "logout") {
      if (session) await users.updateOne({session:digest(session)},{$unset:{session:1,until:1}});
      const response = ok("", "/");
      response.cookies.delete("vascco");
      return response;
    }
    const email = field("email").toLowerCase();
    if (email.length>254 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) return error("Enter a valid email.");
    if (action === "role") {
      const actor = await current(session);
      if (actor?.role !== "superadmin" || email === rootEmail) return error("Access denied",403);
      await users.updateOne({email,role:{$in:["admin","customer","user"]}},{$set:{role:data.role==="admin"?"admin":"customer"}});
      return ok("", "/dashboard");
    }
    const windowMs = 900000;
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "local";
    for (const [key,max] of [[email,action==="forgot"?3:12],["ip:"+ip,80]] as const) {
      const _id = digest(action+":"+key+":"+Math.floor(Date.now()/windowMs));
      const limit = await limits.findOneAndUpdate({_id},{$inc:{count:1},$setOnInsert:{expires:new Date(Date.now()+windowMs)}},{upsert:true,returnDocument:"after"});
      if ((limit?.count || 0)>max) return error("Too many attempts. Try again in 15 minutes.",429);
    }
    const name = field("name"), phone = field("phone"), message = field("message");
    if (["signup","contact","download"].includes(action) && (!name || name.length>100 || /[\r\n]/.test(name))) return error("Enter your name.");
    if (action==="download" || action==="contact") {
      if (!/^[+()0-9 .-]{7,24}$/.test(phone) || phone.replace(/\D/g,"").length<7) return error("Enter a valid phone number.");
      const issue = action==="download" ? (await getMagazines()).find(item=>item.id===data.issue) : undefined;
      if (action==="download" && !issue) return error("Unknown magazine.");
      if (action==="contact" && (!message || message.length>3000)) return error("Enter a message up to 3000 characters.");
      const details = action==="download" ? issue!.date : message;
      const created = new Date();
      const {insertedId} = await records.insertOne({action,name,email,phone,details,created,status:"pending"});
      after(async()=>{
        const subject = action==="download" ? "Magazine download - "+details : "Vascco contact enquiry";
        const text = [name,phone,email,details,created.toISOString()].join("\n");
        const status = await mail(support,subject,text,email).then(()=>"sent",()=>"failed");
        await records.updateOne({_id:insertedId},{$set:{status}});
      });
      return ok("Thank you. Your enquiry has been received.", action==="download" ? issue!.file : "");
    }
    if (action==="forgot") {
      after(async()=>{
        const code = token().slice(0,16);
        const result = await users.updateOne({email},{$set:{reset:digest(code),expires:new Date(Date.now()+windowMs)}});
        if (result.matchedCount) await mail(email,"Reset your Vascco password","Enter this code within 15 minutes on the Vascco reset page: "+code).catch(()=>console.error("Password reset email failed"));
      });
      return ok("", "/account?mode=reset");
    }
    const password = typeof data.password==="string" ? data.password : "";
    if (password.length<8 || password.length>128) return error("Use 8 to 128 characters for your password.");
    if (action==="reset") {
      const hash = await hashPassword(password);
      const result = await users.updateOne({email,reset:digest(field("code")),expires:{$gt:new Date()}},
        {$set:{hash},$unset:{reset:1,expires:1,session:1,until:1}});
      return result.matchedCount ? ok("", "/account?updated=1") : error("Invalid or expired reset code.");
    }
    if (action==="signup") {
      if (email===rootEmail) return error("Email already registered.");
      await users.insertOne({name,email,hash:await hashPassword(password),role:"customer",created:new Date()});
    }
    const user = await users.findOne({email});
    if (!user || !await matches(password,user.hash)) return error("Incorrect email or password.",401);
    const value = token();
    const until = new Date(Date.now() + sessionSeconds * 1000);
    const result = await users.updateOne({_id:user._id,hash:user.hash},{$set:{session:digest(value),until}});
    if (!result.matchedCount) return error("Please sign in again.");
    const response = ok("", staff(user.role)?"/dashboard":"/account");
    response.cookies.set("vascco",value,{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",path:"/",maxAge:sessionSeconds});
    return response;
  } catch (e) {
    if ((e as {code?:number})?.code===11000) return error("Email already registered.");
    console.error("Portal request failed", e instanceof Error ? e.name : "Unknown error");
    return error("Service unavailable. Please try again.",503);
  }
}

export async function GET(req:NextRequest) {
  const user = await current(req.cookies.get("vascco")?.value);
  return NextResponse.json({role:user?.role || null},{headers:{"Cache-Control":"private, no-store"}});
}
