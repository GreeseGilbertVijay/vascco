import Header from "@/components/Header";
import PortalForm from "@/components/PortalForm";
import SocialLinks from "@/components/SocialLinks";

export default function Contact() {
  return <>
    <Header home={false} />
    <main className="portal">
      <section>
        <p className="eyebrow">Vascco / Enquiries</p>
        <h1 className="display">Contact us</h1>
        <PortalForm mode="contact" />
        <div className="contact-socials">
          <h2>Follow Vascco</h2>
          <SocialLinks />
        </div>
      </section>
    </main>
  </>;
}
