import { notFound } from "next/navigation";
import Directory, { type Query } from "../../stay-pondicherry/Directory";
import { directorySections } from "@/lib/categories";

type Params=Promise<{section:string}>;
async function getSection(params:Params) {
  const {section}=await params;
  return directorySections.find(s=>s.slug===section && s.slug!=="stay") || notFound();
}

export async function generateMetadata({params}:{params:Params}) {
  return {title:(await getSection(params)).title+" in Pondicherry | Vascco"};
}

export default async function CategoryDirectory({params,searchParams}:{params:Params;searchParams:Promise<Query>}) {
  return <Directory section={await getSection(params)} searchParams={searchParams}/>;
}
