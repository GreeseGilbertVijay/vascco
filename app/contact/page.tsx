import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PortalForm from "@/components/PortalForm";
import SocialLinks from "@/components/SocialLinks";
import styles from "./contact.module.css";

export default function Contact() {
  return <>
    <Header home={false} />
    <main id="top" className={styles.page}>
      <div className={styles.panel}>
        <div className={styles.intro}>
          <p className={styles.kicker}>Pondicherry &nbsp; / &nbsp; Chennai</p>
          <h1>Contact <em>us</em></h1>
          <p>Planning a visit, promoting an event or looking to advertise in Vascco? Send our team a message.</p>
          <a className={styles.email} href="mailto:support@vascco.in">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <rect x="2" y="4" width="20" height="16" rx="3" />
              <path d="m3 6 9 7 9-7" />
            </svg>
            support@vascco.in
          </a>
        </div>
        <section className={styles.enquiry}>
          <h2>Send an enquiry</h2>
          <PortalForm mode="contact" />
        </section>
      </div>
      <section className={styles.follow}>
        <h2>Follow Vascco</h2>
        <SocialLinks />
      </section>
    </main>
    <Footer />
  </>;
}
