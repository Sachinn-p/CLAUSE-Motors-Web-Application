import { type FormEvent, useEffect, useState } from "react";
import type { SiteSettings, ToastType } from "../../types/index.js";

interface SiteFieldDef {
  key: Exclude<keyof SiteSettings, "about">;
  label: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
}

const SITE_FIELDS: readonly SiteFieldDef[] = [
  { key: "phone", label: "Phone (with 91 prefix)", placeholder: "919876543210", required: true },
  { key: "whatsapp", label: "WhatsApp (with 91 prefix)", placeholder: "919876543210", required: true },
  { key: "email", label: "Public email", placeholder: "dealer@example.com", type: "email" },
  { key: "website", label: "Website", placeholder: "https://clausemotors.com", type: "url" },
  { key: "hours", label: "Visiting hours", placeholder: "Mon–Sat, 9:30 AM – 6:30 PM" },
  { key: "address", label: "Showroom address", placeholder: "Full approved street address" },
  {
    key: "map",
    label: "Google Maps HTTPS link",
    placeholder: "https://maps.app.goo.gl/...",
    type: "url",
  },
];

interface SiteSettingsFormProps {
  site: SiteSettings;
  onSave: (site: SiteSettings) => Promise<void>;
  onNotify: (message: string, type?: ToastType) => void;
}

export function SiteSettingsForm({ site, onSave, onNotify }: SiteSettingsFormProps) {
  const [form, setForm] = useState<SiteSettings>(site);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(site);
  }, [site]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSave(form);
      onNotify("Business & contact details saved.", "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save details.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-xs sm:p-6">
      <div className="border-b border-border-subtle pb-4">
        <h2 className="text-lg font-bold tracking-tight text-navy">
          Business &amp; contact details
        </h2>
        <p className="mt-1 text-sm text-muted">
          Shown across the header, footer, model pages, and contact page.
        </p>
      </div>

      <form className="mt-5 grid max-w-3xl gap-5" onSubmit={handleSubmit}>
        {error && (
          <div
            className="rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm font-semibold text-danger"
            role="alert"
          >
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {SITE_FIELDS.map((field) => (
            <label
              key={field.key}
              className="grid gap-1.5 text-sm font-semibold text-navy"
              htmlFor={`site-${field.key}`}
            >
              {field.label}
              <input
                id={`site-${field.key}`}
                type={field.type || "text"}
                placeholder={field.placeholder}
                className="form-input !py-2.5 !text-sm"
                value={form[field.key] || ""}
                maxLength={400}
                required={field.required}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, [field.key]: e.target.value }))
                }
              />
            </label>
          ))}
        </div>
        <label className="grid gap-1.5 text-sm font-semibold text-navy" htmlFor="site-about">
          About us
          <textarea
            id="site-about"
            className="form-input min-h-[120px] resize-y !text-sm"
            maxLength={1500}
            value={form.about || ""}
            onChange={(e) => setForm((prev) => ({ ...prev, about: e.target.value }))}
          />
          <span className="text-right text-xs font-normal text-muted">
            {(form.about || "").length}/1500
          </span>
        </label>
        <div className="border-t border-border-subtle pt-4">
          <button
            className="btn-primary w-full !rounded-xl sm:w-fit"
            type="submit"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save business details"}
          </button>
        </div>
      </form>
    </div>
  );
}
