import { readFile } from "node:fs/promises";
import path from "node:path";
import { database } from "@/lib/portal";
import { eventWindow } from "@/lib/events";

// Serve files added after the Next.js production build.
export async function GET(_:Request,{params}:{params:Promise<{file:string}>}) {
  const {file}=await params;
  if (!/^[0-9a-f-]{36}\.webp$/.test(file)) return new Response(null,{status:404});
  try {
    const {events}=await database();
    const visible=await events.findOne({images:file,date:{$gte:eventWindow().oldestPublic}},{projection:{_id:1}});
    if (!visible) return new Response(null,{status:404});
    const bytes=await readFile(path.join(process.cwd(),"public","Events",file));
    return new Response(new Uint8Array(bytes),{headers:{
      "Content-Type":"image/webp","Cache-Control":"private, no-cache"
    }});
  } catch { return new Response(null,{status:404}); }
}
