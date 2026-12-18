import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Library from "./Library";

export const metadata = {
  title: "Vascco Magazines | Pondicherry Travel & Lifestyle",
  description: "Browse Vascco magazine covers, preview each issue and download the full PDF.",
};

export default function Magazines() {
  return (
    <div id="top">
      <Header home={false} />
      <Library />
      <Footer />
    </div>
  );
}
