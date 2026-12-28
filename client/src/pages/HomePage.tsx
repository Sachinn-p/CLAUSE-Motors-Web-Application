import { CatalogGrid } from "../components/CatalogGrid.js";
import { ContactSection } from "../components/ContactSection.js";
import { HeroShowcase } from "../components/HeroShowcase.js";
import { Layout } from "../components/Layout.js";
import { useSite } from "../context/SiteContext.js";
import { useDocumentMeta } from "../utils/format.js";

export function HomePage() {
  useDocumentMeta("Home");
  const { site, vehicles, live, loading, error } = useSite();

  return (
    <Layout>
      <HeroShowcase vehicles={vehicles} />
      <CatalogGrid
        vehicles={vehicles}
        site={site}
        live={live}
        loading={loading}
        error={error}
      />
      <ContactSection site={site} />
    </Layout>
  );
}
