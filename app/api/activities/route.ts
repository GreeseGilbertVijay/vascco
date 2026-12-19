import { NextRequest, NextResponse } from "next/server";
import { Binary, ObjectId } from "mongodb";
import sharp from "sharp";
import sanitize from "sanitize-html";
import { current, database } from "@/lib/portal";
import { types as activityTypes, directory as activityDirectory, stayDirectory } from "@/lib/activities";
import { categoryNames } from "@/lib/categories";
import { verifyCaptcha } from "@/lib/recaptcha";
import { recaptchaEnabled } from "@/lib/recaptcha-config";

const fail = (message:string,status=400) => NextResponse.json({message},{status});

function validLink(link:string) {
  try {
    const url=new URL(link);
    return link.length<=2048 && /^https:\/\//i.test(link) && !url.username && !url.password;
  } catch { return false; }
}

async function readImage(file:FormDataEntryValue|null) {
  if (!file || typeof file==="string" || !file.size || file.size>4000000) throw new Error();
  const photo=sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:40000000});
  if (!["jpeg","png","webp"].includes((await photo.metadata()).format!)) throw new Error();
  return new Binary(await photo.rotate().resize(1800,1500,{fit:"inside",withoutEnlargement:true}).webp({quality:85}).toBuffer());
}

export async function POST(req:NextRequest) {
  if (req.headers.get("origin")!==req.nextUrl.origin && req.headers.get("sec-fetch-site")!=="same-origin")
    return fail("Invalid origin",403);
  try {
    const user=await current(req.cookies.get("vascco")?.value);
    if (!user) return fail("Please sign in first.",401);
    const id=req.nextUrl.searchParams.get("review");
    if (id===null && !["admin","superadmin"].includes(user.role)) return fail("Admin access required.",403);
    const size=Number(req.headers.get("content-length"));
    if (!size || size>(id===null?4400000:32000)) return fail("Upload a smaller file or shorten your entry.",413);
    const data=await req.formData();
    const field=(key:string)=>String(data.get(key)||"").trim();
    if (recaptchaEnabled && !await verifyCaptcha(field("captcha"),id===null?"publish_activity":"review_activity"))
      return fail("Verification failed. Please retry.",403);
    const stay=field("kind")==="accommodation";
    const directory=stay?stayDirectory:activityDirectory;
    const types=stay?categoryNames:activityTypes;
    const db=await database();
    const activities=stay?db.stays:db.activities;
    const reviews=stay?db.stayReviews:db.reviews;
    if (id!==null) {
      if (!ObjectId.isValid(id)) return fail("Invalid listing.");
      const activity=new ObjectId(id), rating=Number(field("rating")), comment=field("comment");
      if (!Number.isInteger(rating)||rating<1||rating>5||!comment||comment.length>2000)
        return fail("Choose a rating and write a review.");
      if (!await activities.findOne({_id:activity},{projection:{_id:1}})) return fail("Listing unavailable.",404);
      await reviews.updateOne({activity,author:user._id},
        {$set:{rating,comment,name:user.name,created:new Date()}},{upsert:true});
      return NextResponse.json({url:directory+"/"+id+"#reviews"});
    }
    const target=field("activityId");
    if (data.has("activityId") && !ObjectId.isValid(target)) return fail("Invalid listing.");
    if (field("action")==="delete") {
      if (!target) return fail("Missing listing.");
      const activity=new ObjectId(target);
      const result=await activities.deleteOne({_id:activity});
      if (!result.deletedCount) return fail("Listing unavailable.",404);
      await reviews.deleteMany({activity});
      return NextResponse.json({deleted:true});
    }
    const companyName=field("companyName");
    const title=stay?companyName:field("title"), category=field("category"), address=field("address");
    if (!companyName||companyName.length>140) return fail("Enter a company name of up to 140 characters.");
    const email=field("email");
    if (stay && email && (email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))
      return fail("Enter a valid email address.");
    const phone=field("phone"), hours=field("hours"), about=field("about");
    const mapLocation=field("mapLocation");
    if (mapLocation.length>500) return fail("Shorten the map location.");
    const markup=[field("addressHtml"),field("hoursHtml"),field("aboutHtml")];
    if (markup.some(html=>html.length>50000)) return fail("Reduce the text formatting.");
    const [addressHtml,hoursHtml,aboutHtml]=markup.map(html=>sanitize(html,{
      allowedTags:["p","div","br","b","strong","i","em","u","ul","ol","li","h3"],
      allowedAttributes:{}
    }));
    const links=field("links").split(/\s+/).filter(Boolean);
    if (!types.includes(category)||!title||title.length>140||!address||address.length>500||
        !hours||hours.length>500||!about||about.length>6000) return fail("Check the listing details.");
    if (!/^[+()0-9 .-]{7,24}$/.test(phone)||phone.replace(/\D/g,"").length<7) return fail("Check the phone number.");
    if (links.length>10||!links.every(validLink)) return fail("Use up to ten HTTPS website links.");
    const cover=data.get("banner"), card=data.get("image");
    if ((card instanceof File?card.size:0)+(cover instanceof File?cover.size:0)>4000000)
      return fail("Both images together must be 4 MB or smaller.");
    let image:Binary|undefined, banner:Binary|undefined;
    try {
      if (card instanceof File && card.size) image=await readImage(card);
      if (cover && typeof cover!=="string" && cover.size) banner=await readImage(cover);
    } catch { return fail("Choose valid JPG, PNG or WebP images up to 4 MB combined."); }
    const nightlyRate=field("nightlyRate")?Number(field("nightlyRate")):null;
    const amenities=field("amenities");
    if (stay && (amenities.length>1000 || (nightlyRate!==null &&
      (!Number.isSafeInteger(nightlyRate)||nightlyRate<1||nightlyRate>10000000))))
      return fail("Check the nightly rate and amenities.");
    const fields={...(stay && {email,nightlyRate,amenities,verified:field("verified")==="on"}),title,companyName,category,address,addressHtml,mapLocation,phone,hours,hoursHtml,links,about,aboutHtml,
      ...(banner && {banner,hasBanner:true})};
    if (target) {
      const remove=!banner && field("removeBanner")==="on";
      const result=await activities.updateOne({_id:new ObjectId(target)},{
        $set:{...fields,...(image && {image}),...((image||banner||remove) && {imageVersion:Date.now()})},
        ...(remove && {$unset:{banner:"" as const,hasBanner:"" as const}})
      });
      if (!result.matchedCount) return fail("Listing unavailable.",404);
      return NextResponse.json({url:directory+"/"+target});
    }
    if (!image) return fail("Choose a card image.");
    const result=await activities.insertOne({...fields,image,created:new Date()});
    return NextResponse.json({url:directory+"/"+result.insertedId},{status:201});
  } catch { return fail("Could not save your entry. Please retry.",503); }
}
