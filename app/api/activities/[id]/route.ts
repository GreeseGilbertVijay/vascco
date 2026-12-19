import { ObjectId } from "mongodb";
import { database } from "@/lib/portal";

export async function GET(req:Request,{params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  if (!ObjectId.isValid(id)) return new Response(null,{status:404});
  const db=await database();
  const activities=new URL(req.url).searchParams.has("stay")?db.stays:db.activities;
  const banner=new URL(req.url).searchParams.has("banner");
  const row=await activities.findOne({_id:new ObjectId(id)},{projection:banner?{banner:1}:{image:1}});
  if (!row) return new Response(null,{status:404});
  const image=banner?row.banner:row.image;
  if (!image) return new Response(null,{status:404});
  return new Response(new Uint8Array(image.value()),{headers:{
    "Content-Type":"image/webp","Cache-Control":"public, max-age=31536000, immutable"
  }});
}
