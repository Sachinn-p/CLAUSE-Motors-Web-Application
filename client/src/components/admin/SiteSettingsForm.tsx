import { type FormEvent, useEffect, useState } from "react";
import type { SiteSettings, ToastType } from "../../types/index.js";

interface SiteFieldDef {
  key: Exclude<keyof SiteSettings, "about">;
  label: string;
  type?: string;
  required?: boolean;
}

const SITE_FIELDS: readonly SiteFieldDef[] = [
  { key: "phone", label: "Phone with 91", required: true },
  { key: "whatsapp", label: "WhatsApp with 91", required: true },
  { key: "email", label: "Public email", type: "email" },
  { key: "address", label: "Approved showroom address" },
  { key: "hours", label: "Visiting hours" },
  { key: "map", label: "Verified Google Maps HTTPS link", type: "url" },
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
    <details className="group panel-card">
      <summary className="panel-summary">Business &amp; contact details</summary>
      <form className="mt-4 grid max-w-3xl gap-4" onSubmit={handleSubmit}>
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
                className="form-input"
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
            className="form-input min-h-[110px] resize-y"
            maxLength={1500}
            value={form.about || ""}
            onChange={(e) => setForm((prev) => ({ ...prev, about: e.target.value }))}
          />
        </label>
        <button className="btn-primary w-full sm:w-fit" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save details"}
        </button>
      </form>
    </details>
  );
}
