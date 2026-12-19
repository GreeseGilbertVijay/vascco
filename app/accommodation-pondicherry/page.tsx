import { redirect } from "next/navigation";
import { stayDirectory } from "@/lib/activities";

export default async function LegacyAccommodation({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const search=new URLSearchParams();
  for(const [key,value] of Object.entries(await searchParams)) {
    if(value!==undefined) for(const item of [value].flat()) search.append(key,item);
  }
  redirect(stayDirectory+(search.size?"?"+search:""));
}
