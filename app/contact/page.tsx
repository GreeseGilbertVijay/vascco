import Header from "@/components/Header";
import PortalForm from "@/components/PortalForm";

export default function Contact() {
  return <>
    <Header home={false} />
    <main className="portal">
      <section>
        <p className="eyebrow">Vascco / Enquiries</p>
        <h1 className="display">Contact us</h1>
        <PortalForm mode="contact" />
      </section>
    </main>
  </>;
}
