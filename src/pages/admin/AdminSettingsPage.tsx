import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { api } from '../../lib/api.js';
import type { BusinessSettings, RickshawModel } from '../../../shared/types.js';
import { useStore } from '../../context/StoreContext.js';

export function AdminSettingsPage() {
  const { refreshPublic } = useStore();
  const [form, setForm] = useState<Omit<BusinessSettings, 'updatedAt'> | null>(null);
  const [models, setModels] = useState<RickshawModel[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getAdminOverview()
      .then((res) => {
        const { updatedAt: _u, ...rest } = res.settings;
        setForm(rest);
        setModels(res.models);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load settings.'));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setError('');
    setSavedMsg('');
    setSaving(true);
    try {
      await api.updateSettings(form);
      await refreshPublic();
      setSavedMsg('Business settings saved and updated across the customer site.');
      setTimeout(() => setSavedMsg(''), 3500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return <div className="h-96 animate-pulse rounded-[10px] border border-[#E2E8F0] bg-white" />;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-[#0D2B52]">Business &amp; Contact Settings</h1>
          <p className="mt-1 text-[14px] text-[#526071]">
            Single source of truth for header, hero banner, contact actions, About page, and footer.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-fit items-center gap-2 rounded-[6px] bg-[#0D2B52] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1456A0] disabled:opacity-60 cursor-pointer"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{saving ? 'Saving…' : 'Save Settings'}</span>
        </button>
      </div>

      {savedMsg && (
        <div role="status" className="rounded-[8px] border border-[#237A2C]/30 bg-[#EDF6EE] px-4 py-2.5 text-[13.5px] font-medium text-[#237A2C]">
          {savedMsg}
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-[8px] border border-red-200 bg-red-50 px-4 py-2.5 text-[13.5px] text-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-[10px] border border-[#E2E8F0] bg-white p-6 space-y-4">
            <h2 className="text-[17px] font-bold text-[#0D2B52]">Contact &amp; Showroom Details</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-[13px] font-medium text-[#0D2B52]">Company name</span>
                <input
                  required
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  className="w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-[13px] font-medium text-[#0D2B52]">Short brand mark</span>
                <input
                  required
                  value={form.shortName}
                  onChange={(e) => setForm({ ...form, shortName: e.target.value })}
                  className="w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-[13px] font-medium text-[#0D2B52]">Display phone</span>
                <input
                  required
                  value={form.phoneDisplay}
                  onChange={(e) => setForm({ ...form, phoneDisplay: e.target.value })}
                  className="price-mono w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-[13px] font-medium text-[#0D2B52]">Tel link digits</span>
                <input
                  required
                  value={form.phoneHref}
                  onChange={(e) => setForm({ ...form, phoneHref: e.target.value })}
                  className="price-mono w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-[13px] font-medium text-[#0D2B52]">WhatsApp digits (with country code)</span>
                <input
                  required
                  value={form.whatsappDigits}
                  onChange={(e) => setForm({ ...form, whatsappDigits: e.target.value })}
                  className="price-mono w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-[13px] font-medium text-[#0D2B52]">Public email (blank hides field)</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="Optional"
                  className="w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-[13px] font-medium text-[#0D2B52]">Address line</span>
                <input
                  value={form.addressLine}
                  onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
                  className="w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-[13px] font-medium text-[#0D2B52]">Area / PIN label</span>
                <input
                  value={form.areaLabel}
                  onChange={(e) => setForm({ ...form, areaLabel: e.target.value })}
                  className="w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
                />
              </label>
            </div>
            <label className="block space-y-1.5">
              <span className="text-[13px] font-medium text-[#0D2B52]">Working hours (blank hides field)</span>
              <input
                value={form.workingHours}
                onChange={(e) => setForm({ ...form, workingHours: e.target.value })}
                placeholder="e.g. Mon–Sat, 10:00 AM – 7:00 PM"
                className="w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
              />
            </label>
          </section>

          <section className="rounded-[10px] border border-[#E2E8F0] bg-white p-6 space-y-4">
            <h2 className="text-[17px] font-bold text-[#0D2B52]">Hero &amp; About Content</h2>
            <label className="block space-y-1.5">
              <span className="text-[13px] font-medium text-[#0D2B52]">Hero headline</span>
              <input
                required
                value={form.heroHeadline}
                onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
                className="w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-[13px] font-medium text-[#0D2B52]">Hero description</span>
              <textarea
                rows={3}
                value={form.heroDescription}
                onChange={(e) => setForm({ ...form, heroDescription: e.target.value })}
                className="w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-[13px] font-medium text-[#0D2B52]">Featured hero vehicle</span>
              <select
                value={form.featuredModelId}
                onChange={(e) => setForm({ ...form, featuredModelId: e.target.value })}
                className="w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3 py-2 text-[14px] text-[#0D2B52]"
              >
                {models.filter((m) => m.status === 'published').map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.finish})
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-[13px] font-medium text-[#0D2B52]">About heading</span>
              <input
                value={form.aboutHeading}
                onChange={(e) => setForm({ ...form, aboutHeading: e.target.value })}
                className="w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-[13px] font-medium text-[#0D2B52]">About body copy</span>
              <textarea
                rows={4}
                value={form.aboutBody}
                onChange={(e) => setForm({ ...form, aboutBody: e.target.value })}
                className="w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
              />
            </label>
          </section>
        </div>

        {/* Location Verification & Reference Map */}
        <aside className="lg:col-span-5 space-y-6">
          <section className="rounded-[10px] border border-[#E2E8F0] bg-white p-6 space-y-4">
            <h2 className="text-[17px] font-bold text-[#0D2B52]">Google Maps Verification</h2>
            <p className="text-[13px] leading-relaxed text-[#526071]">
              Enable “Get Directions” only after confirming the exact showroom entrance pin.
            </p>

            <label className="flex items-start gap-3 rounded-[8px] border border-[#E2E8F0] bg-[#F4F7FA] p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={form.directionsVerified}
                onChange={(e) => setForm({ ...form, directionsVerified: e.target.checked })}
                className="mt-1 h-4 w-4 accent-[#237A2C]"
              />
              <span className="text-[13px] font-medium text-[#0D2B52]">
                Showroom entrance pin is verified — enable public Get Directions button
              </span>
            </label>

            <label className="block space-y-1.5">
              <span className="text-[13px] font-medium text-[#0D2B52]">Google Maps URL or iframe embed code</span>
              <input
                type="text"
                value={form.directionsUrl}
                onChange={(e) => setForm({ ...form, directionsUrl: e.target.value })}
                placeholder="https://www.google.com/maps/embed?pb=... or <iframe ...>"
                className="w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[13px] font-medium text-[#0D2B52]">Public location note</span>
              <textarea
                rows={3}
                value={form.mapNote}
                onChange={(e) => setForm({ ...form, mapNote: e.target.value })}
                className="w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
              />
            </label>

          </section>
        </aside>
      </div>
    </form>
  );
}
