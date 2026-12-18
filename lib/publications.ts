import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import magazines from "@/app/vascco-magazines/issues.json";
import express from "@/app/ipondy-express/issues.json";

export const folders = { magazines: "Magazines", maps: "iPondy Maps", express: "iPondy Express" };
export type Kind = keyof typeof folders;
export const isKind = (value: string): value is Kind => Object.hasOwn(folders, value);
export const validMonth = (value: string) => /^(19|20)\d\d-(0[1-9]|1[012])$/.test(value);
export const folder = (kind: Kind) => path.join(process.cwd(), "public", folders[kind]);
export const indexDir = (kind: Kind) => path.join(process.cwd(), "publication-data", kind);
export type Upload = { id: string; cover: string; pdf: string };
export type Magazine = { id: string; date: string; file: string; cover: string; pages?: number };

const maps = [
  { id: "2025-09", date: "Sep – Nov 2025", type: "PDF", file: "Sep%20to%20Nov%202025.pdf", thumbnail: "sep-thumb.webp", pagesList: ["sep-1.webp", "sep-2.webp"] },
  { id: "2025-06", date: "Jun – Aug 2025", type: "PNG", file: "Jun%202025.png" },
  { id: "2025-03", date: "Mar – May 2025", type: "JPG", file: "Mar%202025.jpg" },
];
const newest = (a: {id:string}, b: {id:string}) => b.id.localeCompare(a.id);

async function uploads(kind: Kind) {
  const dir = indexDir(kind);
  const files = await readdir(dir).catch(error => {
    if (error.code === "ENOENT") return [] as string[];
    throw error;
  });
  return Promise.all(files.filter(name => name.endsWith(".json")).map(async name => {
    const {id, cover, pdf}: Upload = JSON.parse(await readFile(path.join(dir, name), "utf8"));
    const base = "/api/publications/" + kind + "/" + id + "/";
    const date = new Date(id + "-01T00:00:00Z").toLocaleDateString("en-US", {
      month: "long", year: "numeric", timeZone: "UTC",
    });
    return { id, date, cover: base + encodeURIComponent(cover), file: base + encodeURIComponent(pdf) };
  }));
}

export async function getMagazines(): Promise<Magazine[]> {
  const originals = magazines.map(issue => ({
    ...issue, cover: "/issues/" + issue.id + "-1.webp", file: "/Magazines/" + encodeURIComponent(issue.file),
  }));
  return [...originals, ...await uploads("magazines")].sort(newest);
}

export async function getEditions(kind: "maps" | "express") {
  const base = "/" + encodeURIComponent(folders[kind]) + "/";
  const originals = kind === "maps" ? maps : express.map(issue => ({
    ...issue, id: new Date("1 " + issue.date + " UTC").toISOString().slice(0,7), pagesList: issue.pages,
  }));
  const items = originals.map(item => ({
    id: item.id, date: item.date, type: item.type, file: base + item.file,
    thumbnail: base + (item.thumbnail ?? item.file), pages: item.pagesList?.map(page => base + page),
  }));
  const added = (await uploads(kind)).map(item => ({ ...item, type: "PDF", thumbnail: item.cover }));
  return [...items, ...added].sort(newest);
}
