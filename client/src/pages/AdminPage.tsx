import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError } from "../api/client.js";
import { CategoriesManager } from "../components/admin/CategoriesManager.js";
import { LoginForm } from "../components/admin/LoginForm.js";
import { PasswordSection } from "../components/admin/PasswordSection.js";
import { SiteSettingsForm } from "../components/admin/SiteSettingsForm.js";
import { VehiclesManager } from "../components/admin/VehiclesManager.js";
import { useAuth } from "../context/AuthContext.js";
import { useSite } from "../context/SiteContext.js";
import type {
  AdminOverview,
  SiteSettings,
  ToastMessage,
  ToastType,
  VehiclePayload,
} from "../types/index.js";
import { useDocumentMeta } from "../utils/format.js";

export function AdminPage() {
  useDocumentMeta("Manage catalogue", "Manage the CLAUSE catalogue");
  const { authenticated, checking, login, logout, changePassword, setAuthenticated } =
    useAuth();
  const { refresh: refreshPublicCatalog } = useSite();

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback((message: string, type: ToastType = "success") => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getAdminOverview();
      setOverview(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setAuthenticated(false);
      } else {
        setError(err instanceof Error ? err.message : "Unable to load catalogue manager.");
      }
    } finally {
      setLoading(false);
    }
  }, [setAuthenticated]);

  useEffect(() => {
    if (authenticated) {
      void loadOverview();
    } else {
      setOverview(null);
    }
  }, [authenticated, loadOverview]);

  const handleSaveSite = async (siteData: SiteSettings): Promise<void> => {
    await api.updateSite(siteData);
    await Promise.all([loadOverview(), refreshPublicCatalog()]);
  };

  const handleSaveCategory = async (id: string, name: string): Promise<void> => {
    if (id) await api.updateCategory(id, name);
    else await api.createCategory(name);
    await Promise.all([loadOverview(), refreshPublicCatalog()]);
  };

  const handleDeleteCategory = async (id: string): Promise<void> => {
    await api.deleteCategory(id);
    await Promise.all([loadOverview(), refreshPublicCatalog()]);
  };

  const handleSaveVehicle = async (id: string, payload: VehiclePayload): Promise<void> => {
    if (id) await api.updateVehicle(id, payload);
    else await api.createVehicle(payload);
    await Promise.all([loadOverview(), refreshPublicCatalog()]);
  };

  const handleDeleteVehicle = async (id: string): Promise<void> => {
    await api.deleteVehicle(id);
    await Promise.all([loadOverview(), refreshPublicCatalog()]);
  };

  const toastEl = toast && (
    <div
      role="status"
      className={`fixed inset-x-4 bottom-4 z-50 rounded-xl px-5 py-3.5 text-sm font-semibold text-white shadow-xl sm:right-6 sm:bottom-6 sm:left-auto sm:max-w-sm ${
        toast.type === "error" ? "bg-danger" : "bg-green"
      }`}
    >
      {toast.message}
    </div>
  );

  if (checking) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <p role="status" className="text-muted">
          Checking session...
        </p>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <>
        <LoginForm onLogin={login} />
        {toastEl}
      </>
    );
  }

  const approvedCount = overview
    ? overview.vehicles.filter((v) => v.approved).length
    : 0;
  const draftCount = overview ? overview.vehicles.length - approvedCount : 0;

  return (
    <main className="mx-auto max-w-[920px] px-4 py-6 pb-16 sm:px-6 sm:py-9">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          className="flex items-center gap-0.5 text-xl font-black tracking-[-1.2px] text-navy italic sm:text-2xl"
          to="/"
        >
          <img src="/logo.webp" alt="" className="h-10 w-10 object-contain sm:h-12 sm:w-12" />
          CLAUSE
        </Link>
        <div className="flex items-center gap-2.5">
          <Link className="btn-alt !px-4 !py-2 !text-[13px]" to="/models">
            View site ↗
          </Link>
          <button
            type="button"
            className="btn-alt !px-4 !py-2 !text-[13px]"
            onClick={() => {
              void logout().then(() => notify("Signed out.", "success"));
            }}
          >
            Sign out
          </button>
        </div>
      </div>

      <h2 className="mt-6 text-3xl font-bold tracking-[-0.04em] text-navy sm:text-4xl">
        Catalogue manager
      </h2>
      {overview && (
        <p className="mt-2 text-sm text-muted sm:text-base">
          {overview.live
            ? "Live mode • Only approved models appear publicly."
            : "Private preview • All drafts are visible. Verify photos, prices and specifications before approving."}
        </p>
      )}

      {error && (
        <div
          className="mt-4 rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm font-semibold text-danger"
          role="alert"
        >
          {error}
        </div>
      )}

      {loading && !overview ? (
        <p role="status" className="mt-6 text-muted">
          Loading catalogue...
        </p>
      ) : (
        overview && (
          <>
            <div
              className="my-6 grid grid-cols-2 gap-3.5 md:grid-cols-4"
              aria-label="Catalogue summary"
            >
              {[
                { label: "Total models", value: overview.vehicles.length },
                { label: "Approved", value: approvedCount },
                { label: "Drafts", value: draftCount },
                { label: "Categories", value: overview.categories.length },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-border-subtle bg-mist p-4"
                >
                  <strong className="block text-[28px] leading-tight font-bold text-navy">
                    {stat.value}
                  </strong>
                  <span className="text-[13px] font-semibold text-muted">{stat.label}</span>
                </div>
              ))}
            </div>

            <PasswordSection
              onChangePassword={changePassword}
              onNotify={notify}
            />
            <SiteSettingsForm
              site={overview.site}
              onSave={handleSaveSite}
              onNotify={notify}
            />
            <CategoriesManager
              categories={overview.categories}
              onSave={handleSaveCategory}
              onDelete={handleDeleteCategory}
              onNotify={notify}
            />
            <VehiclesManager
              vehicles={overview.vehicles}
              categories={overview.categories}
              onSave={handleSaveVehicle}
              onDelete={handleDeleteVehicle}
              onNotify={notify}
            />
          </>
        )
      )}

      {toastEl}
    </main>
  );
}
