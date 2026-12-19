import Image from "next/image";
import styles from "./ExplorePondy.module.css";

const guides = [
  ["events", "Events", "Start with a sunset set by the sea or an evening of live music. Check the venue’s programme for timings and entry details."],
  ["stay", "Accommodation", "Choose a courtyard stay in White Town for café walks, or a room facing the sea for sunrise from your balcony."],
  ["wine", "Wine & Dine", "Try a French bakery at breakfast, a Tamil thali at lunch and a slow seafood dinner on a shaded terrace."],
  ["places", "Places to Visit", "Walk along Rue Romain Rolland for a closer look at the French Quarter’s verandas, then head east to the promenade."],
  ["tours", "Tour Packages", "For a two-day trip, pair a guided heritage walk and a food tour on day one with a beach morning and a visit to Auroville on day two."],
  ["activities", "Activities", "Cycle through White Town in the cool of the morning, paddle through mangroves or ask a local dive centre about introductory dives."],
];

export default function ExplorePondy() {
  return (
    <section className={styles.section} aria-labelledby="explore-pondy">
      <header>
        <div>
          <div className={styles.kicker}>
            <svg width="42" height="16" viewBox="0 0 42 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M1 5q5-5 10 0t10 0t10 0t10 0M1 12q5-5 10 0t10 0t10 0t10 0"/>
            </svg>
            A coastal city guide
          </div>
          <h2 id="explore-pondy" className="display">Explore <em>Pondy</em></h2>
        </div>
        <p>Start with a walk through the French Quarter. End with live music by the sea. What goes in between is up to you.</p>
      </header>
      <div className={styles.grid}>
        {guides.map(([photo, title, guide], index) => (
          <details key={photo} className={styles.card}>
            <summary>
              <Image src={`/${photo}.jpg`} alt="" fill sizes={`(max-width: 690px) 94vw, (max-width: 1050px) 46vw, ${index === 0 || index === 5 ? "43vw" : "24vw"}`} />
              <span className={styles.number} aria-hidden="true">0{index + 1}</span>
              <span className={styles.title}>{title}</span>
              <span className={styles.toggle} aria-hidden="true" />
            </summary>
            <div className={styles.guide}>
              <p>{guide}</p>
              {photo === "stay" && <a href="/accommodation-pondicherry">Browse accommodation</a>}
              {photo === "wine" && <a href="#wine-and-dine">See dining picks ↓</a>}
              {photo === "activities" && <a href="/activities-pondicherry">See all activities ↓</a>}
              {photo === "places" && <small>
                <a href="https://commons.wikimedia.org/wiki/File:French_Quarter,_Pondicherry_(12)_(37255940210).jpg">Photo by Richard Mortel</a> · <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a> · cropped
              </small>}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
