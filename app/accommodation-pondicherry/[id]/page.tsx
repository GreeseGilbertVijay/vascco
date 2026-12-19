import { redirect } from "next/navigation";
import { stayDirectory } from "@/lib/activities";

export default async function LegacyDetail({params}:{params:Promise<{id:string}>}) {
  redirect(stayDirectory+"/"+encodeURIComponent((await params).id));
}
