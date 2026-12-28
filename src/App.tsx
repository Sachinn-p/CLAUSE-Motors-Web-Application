import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext.js';
import { CustomerLayout } from './components/CustomerLayout.js';
import { AdminLayout } from './components/AdminLayout.js';
import { HomePage } from './pages/HomePage.js';
import { ModelsPage } from './pages/ModelsPage.js';
import { ModelDetailPage } from './pages/ModelDetailPage.js';
import { ComparePage } from './pages/ComparePage.js';
import { AboutPage } from './pages/AboutPage.js';
import { ContactPage } from './pages/ContactPage.js';
import { AdminLoginPage } from './pages/admin/AdminLoginPage.js';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage.js';
import { AdminModelsPage } from './pages/admin/AdminModelsPage.js';
import { AdminModelEditorPage } from './pages/admin/AdminModelEditorPage.js';
import { AdminMediaPage } from './pages/admin/AdminMediaPage.js';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage.js';

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          {/* Customer Routes */}
          <Route path="/" element={<CustomerLayout><HomePage /></CustomerLayout>} />
          <Route path="/models" element={<CustomerLayout><ModelsPage /></CustomerLayout>} />
          <Route path="/models/:id" element={<CustomerLayout><ModelDetailPage /></CustomerLayout>} />
          <Route path="/compare" element={<CustomerLayout><ComparePage /></CustomerLayout>} />
          <Route path="/about" element={<CustomerLayout><AboutPage /></CustomerLayout>} />
          <Route path="/contact" element={<CustomerLayout><ContactPage /></CustomerLayout>} />

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminLayout><AdminOverviewPage /></AdminLayout>} />
          <Route path="/admin/models" element={<AdminLayout><AdminModelsPage /></AdminLayout>} />
          <Route path="/admin/models/:id" element={<AdminLayout><AdminModelEditorPage /></AdminLayout>} />
          <Route path="/admin/media" element={<AdminLayout><AdminMediaPage /></AdminLayout>} />
          <Route path="/admin/settings" element={<AdminLayout><AdminSettingsPage /></AdminLayout>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}
