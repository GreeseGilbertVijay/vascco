import { readFile } from "node:fs/promises";
import path from "node:path";

// Serve files added after the Next.js production build.
export async function GET(_:Request,{params}:{params:Promise<{file:string}>}) {
  const {file}=await params;
  if (!/^[0-9a-f-]{36}\.webp$/.test(file)) return new Response(null,{status:404});
  try {
    const bytes=await readFile(path.join(process.cwd(),"public","Events",file));
    return new Response(new Uint8Array(bytes),{headers:{
      "Content-Type":"image/webp","Cache-Control":"public,max-age=31536000,immutable"
    }});
  } catch { return new Response(null,{status:404}); }
}
