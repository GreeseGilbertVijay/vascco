import Header from "@/components/Header";
import Footer from "@/components/Footer";
import s from "./events.module.css";

export const metadata = {title:"Events in Pondicherry | Vascco",description:"Find events in Pondicherry by location, category and date. View venues, times and ticket links."};

export default function EventsLayout({children}:{children:React.ReactNode}) {
  return <>
    <Header home={false} />
    <main id="top" className={s.events}>{children}</main>
    <Footer />
  </>;
}
