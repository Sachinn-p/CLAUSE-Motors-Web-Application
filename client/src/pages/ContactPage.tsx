import { ContactSection } from "../components/ContactSection.js";
import { Layout } from "../components/Layout.js";
import { useSite } from "../context/SiteContext.js";
import { useDocumentMeta } from "../utils/format.js";

export function ContactPage() {
  useDocumentMeta("Contact us");
  const { site } = useSite();

  return (
    <Layout>
      <section className="py-10 sm:py-14">
        <span className="eyebrow">CONTACT US</span>
        <h1 className="mt-5 text-[clamp(2.4rem,6vw,5.4rem)] leading-[0.99] font-bold tracking-[-0.06em] text-navy">
          Plan your <em className="text-green not-italic">visit.</em>
        </h1>
      </section>
      <ContactSection site={site} showMap />
    </Layout>
  );
}
