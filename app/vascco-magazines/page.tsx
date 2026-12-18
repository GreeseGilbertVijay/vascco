import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getMagazines } from "@/lib/publications";
import Library from "./Library";

export const metadata = {
  title: "Vascco Magazines | Pondicherry Travel & Lifestyle",
  description: "Browse Vascco magazine covers, preview each issue and download the full PDF.",
};

export const dynamic = "force-dynamic";

export default async function Magazines() {
  return (
    <div id="top">
      <Header home={false} />
      <Library issues={await getMagazines()} />
      <Footer />
    </div>
  );
}
