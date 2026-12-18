import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PublicationGallery from "@/components/PublicationGallery";
import issues from "./issues.json";
import styles from "../ipondy-maps/maps.module.css";

export const metadata = {
  title: "iPondy Express | Vascco",
  description: "Read and download past issues of iPondy Express, Pondicherry’s monthly journal.",
};

export default function Express() {
  return <>
    <Header home={false} />
    <main id="top" className={styles.maps}>
      <p className={styles.label}>Pondicherry &nbsp; / &nbsp; Monthly journal</p>
      <h1>iPondy <em>Express</em></h1>
      <p>Browse past issues, zoom in to read each page or download the full PDF.</p>
      <PublicationGallery editions={issues} path="/iPondy%20Express/" publication="Express" />
    </main>
    <Footer />
  </>;
}
