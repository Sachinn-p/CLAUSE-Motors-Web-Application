import { Link } from "react-router-dom";
import { ContactSection } from "../components/ContactSection.js";
import { Layout } from "../components/Layout.js";
import { useSite } from "../context/SiteContext.js";
import { useDocumentMeta } from "../utils/format.js";

export function AboutPage() {
  useDocumentMeta("About us");
  const { site } = useSite();

  return (
    <Layout>
      <section className="py-10 sm:py-16">
        <span className="eyebrow">ABOUT CLAUSE</span>
        <h1 className="mt-5 text-[clamp(2.4rem,6vw,5.4rem)] leading-[0.99] font-bold tracking-[-0.06em] text-navy">
          Electric mobility in
          <br />
          <em className="text-green not-italic">West Bengal.</em>
        </h1>
        <p className="mt-5 mb-8 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
          {site?.about ||
            "CLAUSE manufactures electric rickshaws in West Bengal. Explore the range online, then contact the dealer to discuss your route, compare prices and arrange a visit."}
        </p>
        <Link className="btn-primary" to="/models">
          Explore our models →
        </Link>
      </section>
      <ContactSection site={site} showMap />
    </Layout>
  );
}
