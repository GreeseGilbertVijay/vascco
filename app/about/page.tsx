import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getMagazines } from "@/lib/publications";
import styles from "./about.module.css";

export const metadata = {
  title: "About Vascco | Tourism & Branding in Pondicherry and Chennai",
  description: "Explore Vascco’s 21 years in Pondicherry tourism, our travel publications, visitor services and branding work in Chennai.",
};

const offerings = [
  {
    title: "Publications",
    items: [
      ["Vascco", "Travel and lifestyle magazine"],
      ["The iPondy Traveler Map", "Travel guide and route map"],
      ["The iPondy Express", "Monthly journal"],
    ],
  },
  {
    title: "Local connections",
    photo: "/activity-1.webp",
    alt: "Colourful flowers and a painted bench in a leafy courtyard",
    items: [
      ["The iPondy Kiosk", "First private information centre"],
      ["WhatsUp Pondy", "Chatbot system"],
      ["Busihunt", "Business forum"],
    ],
  },
  {
    title: "Branding & media",
    photo: "/events.jpg",
    alt: "An audience watching a live performance under stage lights",
    items: [
      ["Digital marketing", "Social media promotions"],
      ["Events & press releases", "Brand events and press announcements"],
      ["Lifestyle Media", "Local television channel"],
    ],
  },
];

export const dynamic = "force-dynamic";

export default async function About() {
  const issues = await getMagazines();
  return (
    <>
      <Header home={false} />
      <main id="top" className={styles.about}>
        <section className={styles.hero}>
          <div>
            <p className={styles.label}>About Vascco</p>
            <h1>Rooted in<br /><em>Pondicherry.</em></h1>
            <p className={styles.intro}>
              Vascco is a tourism and branding company based in Pondicherry.
              For 21 years, we’ve helped travellers discover the city through
              our magazines, maps and local information services.
            </p>
            <p className={styles.intro}>We’ve now expanded to Chennai, where we offer branding services.</p>
            <a className={styles.button} href="#products">Explore our work <span aria-hidden="true">↓</span></a>
          </div>
          <div className={styles.collage}>
            <img className={styles.coast} src="/tours.jpg" alt="Morning light over the waves along the shore" />
            <img className={styles.house} src="/places.jpg" alt="White columns and a shaded veranda in Pondicherry" />
            <div className={styles.seal}><strong>21</strong> years in<br />tourism</div>
          </div>
        </section>
        <section className={styles.mission}>
          <h2 className={styles.label}>Our mission and vision</h2>
          <p>Our mission is to maximise travel and tourism opportunities, promote economic prosperity and showcase the <em>vibrant identity of Pondicherry</em> to the world.</p>
        </section>
        <section id="products" className={styles.products}>
          <h2>Products <em>&amp;</em> services</h2>
          <div className={styles.grid}>
            {offerings.map(group => (
              <article key={group.title}>
                {group.photo ? (
                  <img className={styles.photo} src={group.photo} alt={group.alt} loading="lazy" />
                ) : (
                  <a className={styles.covers} href="/vascco-magazines/" aria-label="Browse Vascco magazines">
                    {issues.slice(0,3).reverse().map(issue => (
                      <img key={issue.id} src={issue.cover} loading="lazy" alt={issue.date + " cover"} />
                    ))}
                  </a>
                )}
                <h3>{group.title}</h3>
                <dl>
                  {group.items.map(([title, description]) => (
                    <div key={title}>
                      <dt>
                        {title === "Vascco" ? <a href="/vascco-magazines/">VASCCO ↗</a>
                          : title === "The iPondy Traveler Map" ? <a href="/ipondy-maps/">{title} ↗</a>
                          : title === "The iPondy Express" ? <a href="/ipondy-express/">{title} ↗</a>
                          : title}
                      </dt>
                      <dd>{description}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
          <div className={styles.contact}>
            <h2>Work with Vascco</h2>
            <a className={styles.button} href="/contact">Contact us <span aria-hidden="true">↗</span></a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
