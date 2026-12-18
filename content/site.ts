/**
 * ALL WEBSITE COPY LIVES HERE.
 *
 * vascco.in could not be read automatically (its firewall blocks automated
 * requests), so the text below is neutral starter copy. Replace every value
 * with the real content from vascco.in — the layout and animations adapt to
 * whatever you put here (any number of services, projects, stats, steps).
 */

export const site = {
  name: "VASCCO",
  tagline: ["From vision", "to built reality."],
  /** Scroll story at the top of the page — one entry per scene, in order. */
  intro: {
    kicker: "Scroll to explore",
    scenes: [
      { nav: "Beach View Stay", title: ["Beach View", "Accommodation"], text: "Wake up to the ocean in rooms facing the shore, with the lighthouse keeping watch nearby." },
      { nav: "Wine & Dine", title: ["Wine &", "Dine"], text: "Candlelit tables, fine wines and coastal flavours served by the sea." },
      { nav: "Under Water", title: ["Under", "the Water"], text: "Dive into clear blue water and discover the life beneath the waves." },
      { nav: "Beach Walk", title: ["Beach", "Walks"], text: "Barefoot strolls along the shoreline, with nothing but the sound of the sea." },
      { nav: "Party & Events", title: ["Party &", "Events"], text: "Sunset celebrations, live DJs and beachside events — nights made to be remembered." },
      { nav: "Horse Riding", title: ["Horse", "Riding"], text: "Ride along the coast at golden hour, with the surf at your side." },
      { nav: "Swimming Pool", title: ["Swimming", "Pool"], text: "Unwind by the pool — sun loungers, cool water and slow afternoons." },
    ],
  },
  nav: [
    { label: "About Us", href: "/about" },
    { label: "Events", href: "/events-pondicherry/" },
    { label: "Vascco Magazines", href: "/vascco-magazines/", publication: true },
    { label: "iPondy Maps", href: "/ipondy-maps/", publication: true },
    { label: "iPondy Express", href: "/ipondy-express/", publication: true },
    { label: "Services", href: "#services" },
    { label: "Process", href: "#process" },
    { label: "Projects", href: "#projects" },
    { label: "Contact Us", href: "/contact" },
  ],
  hero: {
    eyebrow: "Vascco — Design · Build · Deliver",
    title: ["We shape", "spaces that", "endure."],
    text: "Vascco brings planning, engineering and execution under one roof, so every project moves from first sketch to final handover with clarity, quality and care.",
    cta: { label: "Start a project", href: "#contact" },
  },
  about: {
    label: "About Vascco",
    statement:
      "We believe good spaces are thoughtfully planned and purposefully built. Our team combines design sensibility with engineering discipline to deliver work that performs today and holds its value for years.",
    points: [
      { title: "Integrated team", text: "Design, engineering and site execution working as one." },
      { title: "Transparent process", text: "Clear scopes, honest timelines and no surprises." },
      { title: "Built to last", text: "Quality materials and careful detailing in every phase." },
    ],
  },
  stats: [
    { value: 10, suffix: "+", label: "Years of experience" },
    { value: 150, suffix: "+", label: "Projects delivered" },
    { value: 98, suffix: "%", label: "Client satisfaction" },
    { value: 25, suffix: "+", label: "Specialists on our team" },
  ],
  services: [
    { no: "01", title: "Planning & Design", text: "Site study, concept, layouts and detailed drawings that turn requirements into a clear plan." },
    { no: "02", title: "Engineering", text: "Structural, MEP and services design coordinated for safety, efficiency and buildability." },
    { no: "03", title: "Construction", text: "Residential and commercial builds executed with disciplined site management." },
    { no: "04", title: "Interiors & Fit-out", text: "Interiors that are functional, considered and finished to a high standard." },
    { no: "05", title: "Renovation", text: "Upgrading and re-imagining existing spaces to unlock their full potential." },
  ],
  process: [
    { no: "01", title: "Discover", text: "We listen, visit the site and understand your goals, budget and timeline." },
    { no: "02", title: "Design", text: "Concepts become drawings, 3D views and a fully coordinated plan." },
    { no: "03", title: "Build", text: "Our teams execute on site with weekly progress updates and quality checks." },
    { no: "04", title: "Deliver", text: "Final inspection, handover and support long after the keys change hands." },
  ],
  projects: [
    { title: "Residence One", type: "Residential", year: "2025", tone: "#c9d6ea" },
    { title: "Commercial Block", type: "Commercial", year: "2024", tone: "#e8ded0" },
    { title: "Studio Interiors", type: "Interiors", year: "2024", tone: "#d8e3d6" },
    { title: "Courtyard House", type: "Residential", year: "2023", tone: "#ead6cc" },
  ],
  marquee: ["Planning", "Design", "Engineering", "Construction", "Interiors", "Renovation"],
  contact: {
    title: ["Let’s build", "something great."],
    text: "Tell us about your project and our team will get back to you shortly.",
    email: "info@example.com",
    phone: "+91 00000 00000",
    address: "Your office address, City, India",
    socials: [
      { label: "YouTube", href: "https://www.youtube.com/@ipondy5754" },
      { label: "Instagram", href: "https://www.instagram.com/vascco_pondy" },
      { label: "X (Twitter)", href: "https://twitter.com/PondyI" },
      { label: "Facebook", href: "https://www.facebook.com/vasccotravelmagazine" },
    ],
  },
  footer: {
    line: "Thoughtfully planned. Purposefully built.",
  },
};
