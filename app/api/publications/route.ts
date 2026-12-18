import { NextRequest, NextResponse } from "next/server";
import { link, mkdir, open, unlink } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import sharp from "sharp";
import { current } from "@/lib/portal";
import { folder, getEditions, getMagazines, indexDir, isKind, validMonth } from "@/lib/publications";
import { verifyCaptcha } from "@/lib/recaptcha";
import { recaptchaEnabled } from "@/lib/recaptcha-config";

const fail = (message: string, status = 400) => NextResponse.json({message}, {status});
const safeName = (name: string) => name.length <= 160 && /^[\p{L}\p{N} _().&-]+$/u.test(name)
  && !/^[. ]|^(con|prn|aux|nul|com\d|lpt\d)\./i.test(name);

export async function POST(req: NextRequest) {
  if (req.headers.get("origin") !== req.nextUrl.origin && req.headers.get("sec-fetch-site") !== "same-origin")
    return fail("Invalid origin.", 403);
  const created: string[] = [];
  async function save(file: string, data: Buffer | string) {
    const handle = await open(file, "wx");
    created.push(file);
    try { await handle.writeFile(data); } finally { await handle.close(); }
  }
  try {
    const user = await current(req.cookies.get("vascco")?.value);
    if (!user || !["admin", "superadmin"].includes(user.role)) return fail("Admin access required.", 403);
    const size = Number(req.headers.get("content-length"));
    if (!size || size > 111 * 1024 ** 2) return fail("Upload a PDF up to 100 MB and a cover up to 10 MB.", 413);
    const form = await req.formData();
    if (recaptchaEnabled && !await verifyCaptcha(String(form.get("captcha")), "publish_publication"))
      return fail("Verification failed. Please try again.", 403);
    const kind = String(form.get("kind")), id = String(form.get("month"));
    const cover = form.get("cover"), pdf = form.get("pdf");
    if (!isKind(kind) || !validMonth(id)) return fail("Choose a publication and edition month.");
    if (!cover || typeof cover === "string" || !pdf || typeof pdf === "string" ||
        cover.size > 10 * 1024 ** 2 || pdf.size > 100 * 1024 ** 2)
      return fail("Choose a cover up to 10 MB and a PDF up to 100 MB.");
    if (![cover.name, pdf.name].every(safeName) || !/\.pdf$/i.test(pdf.name))
      return fail("Use simple filenames with letters, numbers, spaces, dots, brackets, hyphens or underscores and a .pdf document.");
    const issues = kind === "magazines" ? await getMagazines() : await getEditions(kind);
    if (issues.some(issue => issue.id === id)) return fail("This edition month already exists.", 409);
    const image = Buffer.from(await cover.arrayBuffer());
    try {
      const decoder = sharp(image, {limitInputPixels: 40000000});
      const {format} = await decoder.metadata();
      if (!["jpeg","png","webp"].includes(format) || cover.name.split(".").pop()?.toLowerCase().replace(/^jpg$/, "jpeg") !== format)
        return fail("Use a JPG, PNG or WebP cover with a matching extension.");
      await decoder.resize(100).toBuffer();
    } catch { return fail("Choose a readable cover up to 40 megapixels."); }
    const document = Buffer.from(await pdf.arrayBuffer());
    if (!document.subarray(0,5).equals(Buffer.from("%PDF-")) || !document.subarray(-1024).includes("%%EOF"))
      return fail("Choose a complete PDF file.");
    const dir = indexDir(kind);
    await mkdir(dir, {recursive:true});
    await mkdir(folder(kind), {recursive:true});
    const temp = path.join(dir, randomUUID() + ".tmp");
    await save(temp, JSON.stringify({id, cover: cover.name, pdf: pdf.name}));
    await save(path.join(folder(kind), cover.name), image);
    await save(path.join(folder(kind), pdf.name), document);
    // Publish only after both files are complete, without replacing a concurrent edition.
    await link(temp, path.join(dir, id + ".json"));
    await unlink(temp).catch(() => {});
    return NextResponse.json({message:"Edition published."}, {status:201});
  } catch (error) {
    await Promise.allSettled(created.map(file => unlink(file)));
    if ((error as NodeJS.ErrnoException).code === "EEXIST") return fail("That filename or edition already exists. Choose another.", 409);
    return fail("Could not publish. Check that the server can save files.", 503);
  }
}
