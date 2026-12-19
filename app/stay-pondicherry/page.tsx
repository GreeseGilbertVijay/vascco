import Directory, { type Query } from "./Directory";
import { directorySections } from "@/lib/categories";

export default function Stay({searchParams}:{searchParams:Promise<Query>}) {
  return <Directory section={directorySections[0]} searchParams={searchParams}/>;
}
