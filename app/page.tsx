import Preloader from "@/components/Preloader";
import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";
import Intro from "@/components/Intro";
import Sections from "@/components/Sections";

export default function Home() {
  return (
    <>
      <Preloader />
      <SmoothScroll />
      <Header />
      <Intro />
      <Sections />
    </>
  );
}
