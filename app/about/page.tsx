import Header from "@/components/Header";
import Opening from "./Opening";

export const metadata = { title: "About Us | VASCCO" };

export default function About() {
  return (
    <>
      <Header home={false} />
      <Opening />
    </>
  );
}
