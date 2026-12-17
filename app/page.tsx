import ExplorePondy from "@/components/ExplorePondy";
import Header from "@/components/Header";
import Preloader from "@/components/Preloader";
import Footer from "@/components/Footer";
import Opening from "./about/Opening";

export default function Home() {
  return (
    <>
      <Preloader />
      <Header />
      <Opening withPreloader />
      <ExplorePondy />
      <Footer />
    </>
  );
}
