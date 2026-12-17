import Preloader from "@/components/Preloader";
import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";
import Intro from "@/components/Intro";
import Sections from "@/components/Sections";

export default function Sample() {
  return (
    <>
      <Preloader />
      <SmoothScroll />
      <Header sample home={false} />
      <Intro />
      <Sections />
    </>
  );
}
