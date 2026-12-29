import { Route, Routes } from "react-router-dom";
import { AboutPage } from "./pages/AboutPage.js";
import { AdminPage } from "./pages/AdminPage.js";
import { ContactPage } from "./pages/ContactPage.js";
import { HomePage } from "./pages/HomePage.js";
import { ModelDetailPage } from "./pages/ModelDetailPage.js";
import { ModelsPage } from "./pages/ModelsPage.js";
import { NotFoundPage } from "./pages/NotFoundPage.js";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/models" element={<ModelsPage />} />
      <Route path="/models/:modelId" element={<ModelDetailPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
