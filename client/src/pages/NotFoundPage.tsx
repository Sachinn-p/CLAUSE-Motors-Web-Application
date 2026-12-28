import { Link } from "react-router-dom";
import { Layout } from "../components/Layout.js";
import { useDocumentMeta } from "../utils/format.js";

export function NotFoundPage() {
  useDocumentMeta("Page not found");

  return (
    <Layout>
      <section className="py-16 sm:py-24">
        <span className="eyebrow">404</span>
        <h1 className="mt-4 text-[clamp(2.4rem,6vw,5rem)] leading-[0.99] font-bold tracking-[-0.06em] text-navy">
          Page not <em className="text-green not-italic">found.</em>
        </h1>
        <p className="mt-4 mb-8 text-lg text-muted">
          The page you requested does not exist or has moved.
        </p>
        <Link className="btn-primary" to="/">
          Back to home →
        </Link>
      </section>
    </Layout>
  );
}
