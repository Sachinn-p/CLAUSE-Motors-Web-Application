import { CatalogGrid } from "../components/CatalogGrid.js";
import { Layout } from "../components/Layout.js";
import { useSite } from "../context/SiteContext.js";
import { useDocumentMeta } from "../utils/format.js";

export function ModelsPage() {
  useDocumentMeta("Our models");
  const { site, vehicles, live, loading, error } = useSite();

  return (
    <Layout>
      <h1 className="sr-only">Electric rickshaw catalogue</h1>
      <CatalogGrid
        vehicles={vehicles}
        site={site}
        live={live}
        loading={loading}
        error={error}
      />
    </Layout>
  );
}
