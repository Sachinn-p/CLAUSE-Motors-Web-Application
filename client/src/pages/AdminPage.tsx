import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError } from "../api/client.js";
import { CategoriesManager } from "../components/admin/CategoriesManager.js";
import { InquiriesManager } from "../components/admin/InquiriesManager.js";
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
import { formatPhone, formatPrice, imageSrc, useDocumentMeta } from "../utils/format.js";

type AdminTab =
  | "overview"
  | "inquiries"
  | "models"
  | "categories"
  | "settings"
  | "security";

interface NavItemDef {
  id: AdminTab;
  label: string;
  subtitle: string;
}

const TAB_META: Record<AdminTab, { title: string; subtitle: string }> = {
  overview: {
    title: "Dashboard overview",
    subtitle: "Monitor offer requests, catalogue readiness, and model approvals.",
  },
  inquiries: {
    title: "Offer requests",
    subtitle: "Review and follow up on customer leads from model pages.",
  },
  models: {
    title: "Models",
    subtitle: "Add, edit, upload photos, and approve electric rickshaw models.",
  },
  categories: {
    title: "Categories",
    subtitle: "Manage vehicle categories shown in the catalogue.",
  },
  settings: {
    title: "Business & contact details",
    subtitle: "Keep phone, WhatsApp, showroom address, and about text up to date.",
  },
  security: {
    title: "Security",
    subtitle: "Manage the owner console password and active sessions.",
  },
};

function NavIcon({ tab }: { tab: AdminTab }) {
  switch (tab) {
    case "overview":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4.5 w-4.5 shrink-0">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "inquiries":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4.5 w-4.5 shrink-0">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" strokeLinejoin="round" />
        </svg>
      );
    case "models":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4.5 w-4.5 shrink-0">
          <path d="M4 16v-3l2-6h12l2 6v3M3 16h18" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="7.5" cy="17.5" r="2" />
          <circle cx="16.5" cy="17.5" r="2" />
        </svg>
      );
    case "categories":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4.5 w-4.5 shrink-0">
          <path d="M4 7h16M4 12h16M4 17h10" strokeLinecap="round" />
        </svg>
      );
    case "settings":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4.5 w-4.5 shrink-0">
          <path d="M3 21h18M5 21V7l7-4 7 4v14" strokeLinejoin="round" />
          <path d="M9 21v-5h6v5" />
        </svg>
      );
    case "security":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4.5 w-4.5 shrink-0">
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" strokeLinecap="round" />
        </svg>
      );
  }
}

export function AdminPage() {
  useDocumentMeta("Admin Console", "Manage the CLAUSE catalogue");
  const { authenticated, checking, login, logout, changePassword, setAuthenticated } =
    useAuth();
  const { refresh: refreshPublicCatalog } = useSite();

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [editingVehicleId, setEditingVehicleId] = useState<string | null>(null);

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

  const handleDeleteInquiry = async (id: string): Promise<void> => {
    await api.deleteInquiry(id);
    await loadOverview();
  };

  const selectTab = (tab: AdminTab): void => {
    setActiveTab(tab);
    if (tab !== "models") setEditingVehicleId(null);
  };

  const openVehicleEditor = (id: string): void => {
    setActiveTab("models");
    setEditingVehicleId(id);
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
  const draftVehicles = overview
    ? overview.vehicles.filter((v) => !v.approved)
    : [];
  const inquiryCount = overview?.inquiries.length ?? 0;

  const navItems: Array<NavItemDef & { badge?: number }> = [
    { id: "overview", label: "Overview", subtitle: "" },
    { id: "inquiries", label: "Offer requests", subtitle: "", badge: inquiryCount },
    { id: "models", label: "Models", subtitle: "", badge: overview?.vehicles.length ?? 0 },
    {
      id: "categories",
      label: "Categories",
      subtitle: "",
      badge: overview?.categories.length ?? 0,
    },
    { id: "settings", label: "Business details", subtitle: "" },
    { id: "security", label: "Security", subtitle: "" },
  ];

  const meta = TAB_META[activeTab];

  return (
    <div className="flex min-h-dvh bg-[#f4f7f7] text-navy">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-navy text-white lg:flex">
        <div className="border-b border-white/10 px-6 py-5">
          <Link
            className="flex items-center gap-1 text-xl font-black tracking-[-1.2px] text-white italic"
            to="/"
          >
            <img src="/logo.webp" alt="" className="h-9 w-9 object-contain" />
            CLAUSE
          </Link>
          <p className="mt-1 text-[11px] font-bold tracking-[1.4px] text-lime/90 uppercase">
            Admin Console
          </p>
        </div>

        <nav aria-label="Admin navigation" className="mt-4 flex-1 space-y-1 px-3">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                  active
                    ? "bg-lime text-navy"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <NavIcon tab={item.id} />
                <span className="flex-1 truncate">{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      active
                        ? "bg-navy/15 text-navy"
                        : item.id === "inquiries" && item.badge > 0
                          ? "bg-green text-white"
                          : "bg-white/15 text-white/90"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-white/10 p-4">
          <Link
            to="/models"
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/20 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-white/10"
          >
            View site ↗
          </Link>
          <button
            type="button"
            onClick={() => {
              void logout().then(() => notify("Signed out.", "success"));
            }}
            className="w-full rounded-xl px-4 py-2.5 text-xs font-bold text-white/75 transition-colors hover:bg-white/10 hover:text-white"
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 border-b border-border-subtle bg-white/95 backdrop-blur-md">
          <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                className="flex shrink-0 items-center gap-0.5 text-lg font-black tracking-[-1px] text-navy italic lg:hidden"
                to="/"
              >
                <img src="/logo.webp" alt="" className="h-8 w-8 object-contain" />
              </Link>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold tracking-tight text-navy sm:text-xl">
                  {meta.title}
                </h1>
                <p className="hidden truncate text-xs text-muted sm:block">
                  {meta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {overview && (
                <button
                  type="button"
                  onClick={() => openVehicleEditor("new")}
                  className="btn-primary !rounded-xl !px-3.5 !py-2 !text-xs sm:!px-4 sm:!text-sm"
                >
                  + Add model
                </button>
              )}
              <Link
                className="btn-alt !rounded-xl !px-3 !py-2 !text-xs lg:hidden"
                to="/models"
                target="_blank"
                rel="noopener noreferrer"
              >
                Site ↗
              </Link>
              <button
                type="button"
                className="rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs font-bold text-navy hover:bg-mist lg:hidden"
                onClick={() => {
                  void logout().then(() => notify("Signed out.", "success"));
                }}
              >
                Sign out
              </button>
            </div>
          </div>

          {/* Mobile Tab Strip */}
          <div className="flex gap-1 overflow-x-auto border-t border-border-subtle/70 px-3 py-2 lg:hidden">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                    active ? "bg-navy text-white" : "text-muted hover:bg-mist hover:text-navy"
                  }`}
                >
                  {item.label}
                  {item.badge !== undefined && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                        active ? "bg-white/20 text-white" : "bg-mist text-navy"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 pb-16 sm:px-6 lg:px-8 lg:py-7">
          {error && (
            <div
              className="mb-5 rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm font-semibold text-danger"
              role="alert"
            >
              {error}
            </div>
          )}

          {loading && !overview ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5" aria-busy="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-24 animate-shimmer rounded-2xl bg-[linear-gradient(90deg,#e9f0f0_25%,#f4f8f8_50%,#e9f0f0_75%)] bg-[length:200%_100%]"
                />
              ))}
            </div>
          ) : (
            overview && (
              <>
                {activeTab === "overview" && (
                  <div className="space-y-6">
                    <div
                      className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-5"
                      aria-label="Catalogue summary"
                    >
                      {[
                        {
                          label: "Total models",
                          value: overview.vehicles.length,
                          accent: "text-navy",
                          tab: "models" as AdminTab,
                        },
                        {
                          label: "Approved",
                          value: approvedCount,
                          accent: "text-success",
                          tab: "models" as AdminTab,
                        },
                        {
                          label: "Drafts",
                          value: draftVehicles.length,
                          accent: "text-warning",
                          tab: "models" as AdminTab,
                        },
                        {
                          label: "Offer requests",
                          value: overview.inquiries.length,
                          accent: "text-green",
                          tab: "inquiries" as AdminTab,
                        },
                        {
                          label: "Categories",
                          value: overview.categories.length,
                          accent: "text-navy",
                          tab: "categories" as AdminTab,
                        },
                      ].map((stat) => (
                        <button
                          key={stat.label}
                          type="button"
                          onClick={() => selectTab(stat.tab)}
                          className="rounded-2xl border border-border-subtle bg-white p-4 text-left shadow-xs transition-all hover:border-border-strong hover:shadow-sm sm:p-5"
                        >
                          <span className="text-xs font-bold tracking-wide text-muted uppercase">
                            {stat.label}
                          </span>
                          <strong
                            className={`mt-2 block text-3xl leading-none font-bold ${stat.accent}`}
                          >
                            {stat.value}
                          </strong>
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                      {/* Recent Offer Requests */}
                      <section className="overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-xs">
                        <div className="flex items-center justify-between gap-2 border-b border-border-subtle px-5 py-4">
                          <h2 className="text-base font-bold text-navy">
                            Recent offer requests
                          </h2>
                          <button
                            type="button"
                            onClick={() => selectTab("inquiries")}
                            className="text-xs font-bold text-green hover:underline"
                          >
                            View all →
                          </button>
                        </div>

                        {overview.inquiries.length === 0 ? (
                          <p className="px-5 py-10 text-center text-sm text-muted">
                            No offer requests yet.
                          </p>
                        ) : (
                          <div className="divide-y divide-border-subtle">
                            {overview.inquiries.slice(0, 5).map((inq) => (
                              <div
                                key={inq.id}
                                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                              >
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <strong className="text-sm font-bold text-navy">
                                      {inq.name}
                                    </strong>
                                    <span className="rounded-full bg-green-light px-2 py-0.5 text-[11px] font-bold text-green">
                                      CLAUSE {inq.vehicleCode}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 text-xs text-muted">
                                    {inq.location} • {formatPhone(inq.phone)}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2 text-xs font-bold">
                                  <a
                                    href={`tel:+${inq.phone}`}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-white px-2.5 py-1.5 text-navy hover:bg-mist"
                                  >
                                    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true">
                                      <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.36 2.3.55 3.6.55a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.6 21 3 13.4 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.22 2.21Z" />
                                    </svg>
                                    Call
                                  </a>
                                  <a
                                    href={`https://wa.me/${inq.phone}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-green-light px-2.5 py-1.5 text-green hover:bg-green hover:text-white"
                                  >
                                    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true">
                                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                                    </svg>
                                    WhatsApp
                                  </a>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </section>

                      {/* Models Awaiting Approval */}
                      <section className="overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-xs">
                        <div className="flex items-center justify-between gap-2 border-b border-border-subtle px-5 py-4">
                          <h2 className="text-base font-bold text-navy">
                            Models awaiting approval
                          </h2>
                          <button
                            type="button"
                            onClick={() => selectTab("models")}
                            className="text-xs font-bold text-green hover:underline"
                          >
                            Manage all →
                          </button>
                        </div>

                        {draftVehicles.length === 0 ? (
                          <p className="px-5 py-10 text-center text-sm text-success">
                            All models are approved.
                          </p>
                        ) : (
                          <div className="divide-y divide-border-subtle">
                            {draftVehicles.slice(0, 5).map((vehicle) => (
                              <div
                                key={vehicle.id}
                                className="flex items-center justify-between gap-3 px-5 py-3"
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <img
                                    src={imageSrc(vehicle.images[0])}
                                    alt=""
                                    className="h-11 w-14 shrink-0 rounded-lg border border-border-subtle bg-mist object-contain"
                                  />
                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-bold text-navy">
                                      CLAUSE {vehicle.code}
                                    </p>
                                    <p className="text-xs text-muted">
                                      {formatPrice(vehicle)}
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => openVehicleEditor(vehicle.id)}
                                  className="shrink-0 rounded-lg border border-border-subtle bg-white px-3 py-1.5 text-xs font-bold text-navy transition-colors hover:bg-navy hover:text-white"
                                >
                                  Review →
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </section>
                    </div>
                  </div>
                )}

                {activeTab === "inquiries" && (
                  <InquiriesManager
                    inquiries={overview.inquiries}
                    onDelete={handleDeleteInquiry}
                    onNotify={notify}
                  />
                )}

                {activeTab === "models" && (
                  <VehiclesManager
                    vehicles={overview.vehicles}
                    categories={overview.categories}
                    editingVehicleId={editingVehicleId}
                    onEditVehicle={setEditingVehicleId}
                    onSave={handleSaveVehicle}
                    onDelete={handleDeleteVehicle}
                    onNotify={notify}
                  />
                )}

                {activeTab === "categories" && (
                  <CategoriesManager
                    categories={overview.categories}
                    vehicles={overview.vehicles}
                    onSave={handleSaveCategory}
                    onDelete={handleDeleteCategory}
                    onNotify={notify}
                  />
                )}

                {activeTab === "settings" && (
                  <SiteSettingsForm
                    site={overview.site}
                    onSave={handleSaveSite}
                    onNotify={notify}
                  />
                )}

                {activeTab === "security" && (
                  <PasswordSection
                    onChangePassword={changePassword}
                    onNotify={notify}
                  />
                )}
              </>
            )
          )}
        </main>
      </div>

      {toastEl}
    </div>
  );
}
