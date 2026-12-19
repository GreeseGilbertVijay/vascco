import { headers } from "next/headers";
import ExplorePondy from "@/components/ExplorePondy";
import Picks from "@/components/Picks";
import Header from "@/components/Header";
import Preloader from "@/components/Preloader";
import Footer from "@/components/Footer";
import Opening from "./about/Opening";
import Publications from "./Publications";
import Clients from "@/components/Clients";

export const dynamic = "force-dynamic";

export default async function Home() {
  const request = await headers();
  const referrer = request.get("referer");
  const returning = request.get("sec-fetch-site") === "same-origin" &&
    !!referrer && URL.canParse(referrer) && new URL(referrer).pathname !== "/";
  return (
    <>
      {!returning && <Preloader home />}
      <Header />
      <Opening withPreloader={!returning} />
      <ExplorePondy />
      <Picks id="stays" />
      <Picks id="wine-and-dine" />
      <Picks id="activities" />
      <Publications />
      <Clients />
      <Footer />
    </>
  );
}
