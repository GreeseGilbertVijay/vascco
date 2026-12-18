import ExplorePondy from "@/components/ExplorePondy";
import Picks from "@/components/Picks";
import Header from "@/components/Header";
import Preloader from "@/components/Preloader";
import Footer from "@/components/Footer";
import Opening from "./about/Opening";
import Publications from "./Publications";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <Preloader home />
      <Header />
      <Opening withPreloader />
      <ExplorePondy />
      <Picks id="stays" />
      <Picks id="wine-and-dine" />
      <Picks id="activities" />
      <Publications />
      <Footer />
    </>
  );
}
