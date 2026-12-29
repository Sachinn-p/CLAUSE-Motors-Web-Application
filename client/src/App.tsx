import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { HomePage } from "./pages/HomePage.js";

const AboutPage = lazy(() =>
  import("./pages/AboutPage.js").then((m) => ({ default: m.AboutPage })),
);
const AdminPage = lazy(() =>
  import("./pages/AdminPage.js").then((m) => ({ default: m.AdminPage })),
);
const ContactPage = lazy(() =>
  import("./pages/ContactPage.js").then((m) => ({ default: m.ContactPage })),
);
const ModelDetailPage = lazy(() =>
  import("./pages/ModelDetailPage.js").then((m) => ({ default: m.ModelDetailPage })),
);
const ModelsPage = lazy(() =>
  import("./pages/ModelsPage.js").then((m) => ({ default: m.ModelsPage })),
);
const NotFoundPage = lazy(() =>
  import("./pages/NotFoundPage.js").then((m) => ({ default: m.NotFoundPage })),
);

function RouteFallback() {
  return (
    <div
      className="flex min-h-dvh items-center justify-center bg-white text-sm font-semibold text-muted"
      role="status"
    >
      Loading...
    </div>
  );
}

export function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/models" element={<ModelsPage />} />
        <Route path="/models/:modelId" element={<ModelDetailPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
