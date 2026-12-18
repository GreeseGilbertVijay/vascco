import PublicationGallery from "@/components/PublicationGallery";

export const editions = [
  { date: "Sep – Nov 2025", type: "PDF", file: "Sep%20to%20Nov%202025.pdf", thumbnail: "sep-thumb.webp", pages: ["sep-1.webp", "sep-2.webp"] },
  { date: "Jun – Aug 2025", type: "PNG", file: "Jun%202025.png" },
  { date: "Mar – May 2025", type: "JPG", file: "Mar%202025.jpg" },
];
export const path = "/iPondy%20Maps/";

export default function MapGallery() {
  return <PublicationGallery editions={editions} path={path} publication="Maps" />;
}
