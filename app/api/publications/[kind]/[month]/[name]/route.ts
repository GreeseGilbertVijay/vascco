import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { Readable } from "node:stream";
import path from "node:path";
import { folder, indexDir, isKind, validMonth, type Upload } from "@/lib/publications";

// Next's production public-file list is fixed at build time.
export async function GET(_req: Request, {params}: {params: Promise<{kind:string; month:string; name:string}>}) {
  const {kind, month, name} = await params;
  const missing = () => new Response(null, {status:404});
  if (!isKind(kind) || !validMonth(month) || /[/\\:]/.test(name)) return missing();
  try {
    const issue: Upload = JSON.parse(await readFile(path.join(indexDir(kind), month + ".json"), "utf8"));
    if (name !== issue.pdf && name !== issue.cover) return missing();
    const file = path.join(folder(kind), name);
    const {size} = await stat(file);
    const type = name === issue.pdf ? "application/pdf" : "image/" + path.extname(name).slice(1).toLowerCase().replace(/^jpg$/, "jpeg");
    return new Response(Readable.toWeb(createReadStream(file)) as ReadableStream, {headers: {
      "Content-Type": type, "Content-Length": String(size), "X-Content-Type-Options": "nosniff",
      "Content-Disposition": "inline; filename*=UTF-8''" + encodeURIComponent(name).replaceAll("(", "%28").replaceAll(")", "%29"),
    }});
  } catch { return missing(); }
}
