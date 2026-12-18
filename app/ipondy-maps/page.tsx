import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MapGallery from "./MapGallery";
import styles from "./maps.module.css";

export const metadata = {
  title: "iPondy Maps | Vascco",
  description: "Preview the iPondy travel guide and route map for Pondicherry and browse past covers.",
};

export default function Maps() {
  return <>
    <Header home={false} />
    <main id="top" className={styles.maps}>
      <p className={styles.label}>Pondicherry &nbsp; / &nbsp; Travel guide &amp; route map</p>
      <h1>iPondy <em>Maps</em></h1>
      <p>Zoom in on the city map, turn to the visitor guide or browse earlier covers.</p>
      <MapGallery />
    </main>
    <Footer />
  </>;
}
