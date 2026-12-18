import { NextRequest, NextResponse } from "next/server";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import sharp from "sharp";
import { database, current } from "@/lib/portal";
import { categories, eventsPath, eventWindow } from "@/lib/events";
import { verifyCaptcha } from "@/lib/recaptcha";
import { recaptchaEnabled } from "@/lib/recaptcha-config";

const fail = (message:string,status=400) => NextResponse.json({message},{status});
const folder = path.join(process.cwd(),"public","Events");

function validLink(value:string) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch { return false; }
}

export async function POST(req:NextRequest) {
  if (req.headers.get("origin") !== req.nextUrl.origin && req.headers.get("sec-fetch-site") !== "same-origin")
    return fail("Invalid origin",403);
  const images:string[] = [];
  try {
    const actor = await current(req.cookies.get("vascco")?.value);
    if (!actor || !["admin","superadmin"].includes(actor.role)) return fail("Please sign in as an admin.",403);
    const size = Number(req.headers.get("content-length"));
    if (!size || size > 26*1024*1024) return fail("Upload up to 25 MB in total.",413);
    const form = await req.formData();
    const field = (key:string) => String(form.get(key) || "").trim();
    if (recaptchaEnabled && !await verifyCaptcha(field("captcha"),"publish_event"))
      return fail("Verification failed. Please try again.",403);
    const title=field("title"), date=field("date"), time=field("time"), category=field("category");
    const about=field("about"), location=field("location"), address=field("address"), phone=field("phone");
    const platforms=field("platforms"), bookmyshow=field("bookmyshow"), insider=field("insider");
    if (!title || title.length>140 || !location || location.length>100 || !address || address.length>500 ||
        !about || about.length>6000 || platforms.length>250 || !categories.includes(category))
      return fail("Check your event title, category, description and venue.");
    const day = new Date(date+"T00:00:00Z");
    if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0,10)!==date || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))
      return fail("Enter a valid date and time.");
    if (!/^[+()0-9 .-]{7,24}$/.test(phone) || phone.replace(/\D/g,"").length<7) return fail("Enter a valid contact number.");
    if (![bookmyshow,insider].every(link=>link.length<=2048 && validLink(link))) return fail("Enter HTTPS ticket links.");
    const files = form.getAll("images").filter((file):file is File => typeof file!=="string" && file.size>0);
    if (!files.length || files.length>5 || files.reduce((sum,f)=>sum+f.size,0)>25*1024*1024)
      return fail("Choose 1–5 images, up to 25 MB combined.");
    const buffers:Buffer[] = [];
    try {
      for (const file of files) {
        const image = sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:40000000});
        const info = await image.metadata();
        if (!["jpeg","png","webp"].includes(info.format)) return fail("Choose JPG, PNG or WebP images.");
        buffers.push(await image.rotate().resize({width:2000,height:2000,fit:"inside",withoutEnlargement:true}).webp({quality:90}).toBuffer());
      }
    } catch { return fail("Cannot read an image. Use JPG, PNG or WebP up to 40 megapixels."); }
    await mkdir(folder,{recursive:true});
    for (const buffer of buffers) {
      const name=randomUUID()+".webp";
      await writeFile(path.join(folder,name),buffer,{flag:"wx"});
      images.push(name);
    }
    const {events}=await database();
    const result=await events.insertOne({title,date,time,category,location,address,about,platforms,bookmyshow,insider,phone,images,created:new Date()});
    const url = date < eventWindow().oldestPublic ? "/dashboard?tab=drafts" : eventsPath+"/"+result.insertedId;
    return NextResponse.json({url},{status:201});
  } catch {
    await Promise.allSettled(images.map(file=>unlink(path.join(folder,file))));
    return fail("Could not publish this event. Please retry.",503);
  }
}
