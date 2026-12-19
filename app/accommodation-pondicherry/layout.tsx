import Header from "@/components/Header";
import Footer from "@/components/Footer";
import s from "../activities-pondicherry/style.module.css";

export const dynamic="force-dynamic";
export const metadata={title:"Accommodation in Pondicherry | Vascco"};

export default function Layout({children}:{children:React.ReactNode}) {
  return <><Header home={false}/><main id="top" className={s.main}>{children}</main><Footer/></>;
}
