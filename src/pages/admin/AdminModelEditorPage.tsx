import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Upload,
  Trash2,
  Star,
  ArrowUp,
  ArrowDown,
  Save,
  FolderOpen,
  X,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import {
  SPEC_FIELDS,
  type MediaAsset,
  type ModelImage,
  type ModelSpecs,
  type ModelStatus,
  type RickshawModel,
} from '../../../shared/types.js';
import { useStore } from '../../context/StoreContext.js';
import { ModelCard } from '../../components/ModelCard.js';

function blankSpecs(): ModelSpecs {
  return {
    batteryType: '',
    batteryCapacity: '',
    rangeKm: '',
    chargingTimeHours: '',
    motorPowerW: '',
    seats: '',
    payloadKg: '',
    maxSpeedKmh: '',
    colours: '',
    warranty: '',
  };
}

function emptyDraft() {
  return {
    code: '',
    name: '',
    category: 'E-Rickshaw',
    finish: '',
    status: 'draft' as ModelStatus,
    priceMin: '' as string,
    priceMax: '' as string,
    priceNote: 'Indicative showroom price range. Confirm current price and inclusions with dealer.',
    shortDescription: '',
    description: '',
    images: [] as ModelImage[],
    specs: blankSpecs(),
    internalNotes: '',
  };
}

export function AdminModelEditorPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const { refreshPublic } = useStore();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [recordId, setRecordId] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<number | undefined>(undefined);
  const [form, setForm] = useState(emptyDraft());
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [mediaOpen, setMediaOpen] = useState(false);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);

  useEffect(() => {
    if (isNew) {
      setLoading(false);
      setRecordId('');
      setSortOrder(undefined);
      setForm(emptyDraft());
      return;
    }
    setLoading(true);
    api
      .getAdminOverview()
      .then((res) => {
        const found = res.models.find((m) => m.id === id);
        if (!found) {
          setError('Model record not found.');
          return;
        }
        setRecordId(found.id);
        setSortOrder(found.sortOrder);
        setForm({
          code: found.code,
          name: found.name,
          category: found.category,
          finish: found.finish,
          status: found.status,
          priceMin: found.priceMin !== null ? String(found.priceMin) : '',
          priceMax: found.priceMax !== null ? String(found.priceMax) : '',
          priceNote: found.priceNote,
          shortDescription: found.shortDescription,
          description: found.description,
          images: found.images,
          specs: { ...blankSpecs(), ...found.specs },
          internalNotes: found.internalNotes,
        });
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load model.'))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const parseNum = (raw: string): number | null => {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : null;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSavedMsg('');
    const priceMin = parseNum(form.priceMin);
    const priceMax = parseNum(form.priceMax);
    if (priceMin !== null && priceMax !== null && priceMax < priceMin) {
      setError('Maximum price must be greater than or equal to minimum price.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        code: form.code.trim(),
        name: form.name.trim() || `CLAUSE ${form.code.trim()}`,
        category: form.category.trim() || 'E-Rickshaw',
        finish: form.finish.trim(),
        status: form.status,
        sortOrder,
        priceMin,
        priceMax,
        priceNote: form.priceNote.trim(),
        shortDescription: form.shortDescription.trim(),
        description: form.description.trim(),
        images: form.images,
        specs: form.specs,
        internalNotes: form.internalNotes.trim(),
      };
      if (isNew) {
        const { model } = await api.createModel(payload);
        await refreshPublic();
        navigate(`/admin/models/${model.id}`, { replace: true });
      } else {
        await api.updateModel(recordId, { ...payload, sortOrder: sortOrder ?? 1 });
        await refreshPublic();
        setSavedMsg('Changes saved and synced to the customer showroom.');
        setTimeout(() => setSavedMsg(''), 3500);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError('');
    setUploading(true);
    try {
      const uploaded: ModelImage[] = [];
      for (const file of Array.from(files)) {
        const res = await api.uploadImage(file);
        uploaded.push({
          id: res.id,
          url: res.url,
          alt: `${form.name || form.code || 'CLAUSE'} electric rickshaw view`,
          viewLabel: 'Photo',
          provisional: false,
        });
      }
      setForm((prev) => ({ ...prev, images: [...prev.images, ...uploaded] }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const openLibrary = async () => {
    setMediaOpen(true);
    try {
      const res = await api.getMedia();
      setMediaAssets(res.assets);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load asset library.');
    }
  };

  const addFromLibrary = (asset: MediaAsset) => {
    if (form.images.some((i) => i.url === asset.url)) return;
    setForm((prev) => ({
      ...prev,
      images: [
        ...prev.images,
        {
          id: `lib_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          url: asset.url,
          alt: asset.alt,
          viewLabel: asset.filename.replace(/\.(webp|png|jpe?g)$/i, ''),
          provisional: false,
        },
      ],
    }));
    setMediaOpen(false);
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= form.images.length) return;
    const copy = [...form.images];
    const [item] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, item);
    setForm((prev) => ({ ...prev, images: copy }));
  };

  const setAsCover = (idx: number) => {
    if (idx === 0) return;
    const copy = [...form.images];
    const [item] = copy.splice(idx, 1);
    copy.unshift(item);
    setForm((prev) => ({ ...prev, images: copy }));
  };

  const previewModel: RickshawModel = {
    id: recordId || 'preview',
    code: form.code || 'CODE',
    name: form.name || `CLAUSE ${form.code || 'NEW'}`,
    category: form.category || 'E-Rickshaw',
    finish: form.finish || 'Standard finish',
    status: form.status,
    sortOrder: sortOrder ?? 99,
    priceMin: parseNum(form.priceMin),
    priceMax: parseNum(form.priceMax),
    priceNote: form.priceNote,
    shortDescription: form.shortDescription,
    description: form.description,
    images: form.images,
    specs: form.specs,
    internalNotes: form.internalNotes,
    updatedAt: new Date().toISOString(),
  };

  if (loading) {
    return <div className="h-96 animate-pulse rounded-[10px] border border-[#E2E8F0] bg-white" />;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/admin/models"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#526071] hover:text-[#0D2B52]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Models Catalogue</span>
          </Link>
          <h1 className="mt-1 text-[28px] font-bold tracking-[-0.02em] text-[#0D2B52]">
            {isNew ? 'Add New Model' : `Edit ${form.name || form.code}`}
          </h1>
          {!isNew && recordId && (
            <p className="price-mono mt-0.5 text-[12px] text-[#526071]">
              Internal Record ID: {recordId}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {!isNew && form.status === 'published' && (
            <Link
              to={`/models/${recordId}`}
              target="_blank"
              className="rounded-[6px] border border-[#E2E8F0] bg-white px-4 py-2.5 text-[14px] font-medium text-[#0D2B52] hover:bg-[#F4F7FA]"
            >
              View Live
            </Link>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-[6px] bg-[#0D2B52] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1456A0] disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? 'Saving…' : 'Save Changes'}</span>
          </button>
        </div>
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

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          {/* Identity & Pricing */}
          <section className="rounded-[10px] border border-[#E2E8F0] bg-white p-6 space-y-5">
            <h2 className="text-[17px] font-bold text-[#0D2B52]">Identity &amp; Pricing</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-[13px] font-medium text-[#0D2B52]">Model code *</span>
                <input
                  required
                  value={form.code}
                  onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
                  placeholder="e.g. ASI016"
                  className="price-mono w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-[13px] font-medium text-[#0D2B52]">Publication status</span>
                <select
                  value={form.status}
                  onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as ModelStatus }))}
                  className="w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3 py-2 text-[14px] font-medium text-[#0D2B52]"
                >
                  <option value="published">Published (visible to customers)</option>
                  <option value="hold">Hold · Review (hidden from customers)</option>
                  <option value="draft">Draft (hidden from customers)</option>
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-[13px] font-medium text-[#0D2B52]">Display name *</span>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. CLAUSE ASI016"
                  className="w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-[13px] font-medium text-[#0D2B52]">Finish / colour label</span>
                <input
                  value={form.finish}
                  onChange={(e) => setForm((p) => ({ ...p, finish: e.target.value }))}
                  placeholder="e.g. Mint and white"
                  className="w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-[13px] font-medium text-[#0D2B52]">Minimum price (INR)</span>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={form.priceMin}
                  onChange={(e) => setForm((p) => ({ ...p, priceMin: e.target.value }))}
                  placeholder="e.g. 145000"
                  className="price-mono w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-[13px] font-medium text-[#0D2B52]">Maximum price (INR)</span>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={form.priceMax}
                  onChange={(e) => setForm((p) => ({ ...p, priceMax: e.target.value }))}
                  placeholder="e.g. 155000"
                  className="price-mono w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-[13px] font-medium text-[#0D2B52]">Price note</span>
              <input
                value={form.priceNote}
                onChange={(e) => setForm((p) => ({ ...p, priceNote: e.target.value }))}
                className="w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[13px] font-medium text-[#0D2B52]">Description</span>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Plain, verified overview shown in Quick View and Model Detail page."
                className="w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
              />
            </label>
          </section>

          {/* Gallery Manager */}
          <section className="rounded-[10px] border border-[#E2E8F0] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[17px] font-bold text-[#0D2B52]">Photo Gallery ({form.images.length})</h2>
                <p className="text-[13px] text-[#526071]">First image is the cover shown on catalogue cards.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFileUpload(e.target.files)}
                />
                <button
                  type="button"
                  onClick={openLibrary}
                  className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#E2E8F0] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#0D2B52] hover:bg-[#F4F7FA] cursor-pointer"
                >
                  <FolderOpen className="h-4 w-4 text-[#1456A0]" />
                  <span>From Library</span>
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#237A2C] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[#1B6222] disabled:opacity-60 cursor-pointer"
                >
                  <Upload className="h-4 w-4" />
                  <span>{uploading ? 'Uploading…' : 'Upload Photos'}</span>
                </button>
              </div>
            </div>

            {form.images.length === 0 ? (
              <div className="rounded-[8px] border border-dashed border-[#CBD5E1] bg-[#F4F7FA] p-8 text-center text-[14px] text-[#526071]">
                No photos attached. Customers will see an honest “Photo pending confirmation” placeholder until you upload or pick a photo.
              </div>
            ) : (
              <div className="space-y-3">
                {form.images.map((img, i) => (
                  <div
                    key={img.id}
                    className={`flex flex-col gap-3 rounded-[8px] border p-3 sm:flex-row sm:items-center ${
                      i === 0 ? 'border-[#237A2C] bg-[#EDF6EE]/40' : 'border-[#E2E8F0] bg-white'
                    }`}
                  >
                    <div className="h-20 w-28 shrink-0 overflow-hidden rounded-[6px] border border-[#E2E8F0] bg-[#F4F7FA] flex items-center justify-center">
                      <img src={img.url} alt="" className="h-full w-full object-contain" />
                    </div>
                    <div className="flex-1 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        value={img.viewLabel}
                        onChange={(e) => {
                          const v = e.target.value;
                          setForm((p) => ({
                            ...p,
                            images: p.images.map((x, idx) => (idx === i ? { ...x, viewLabel: v } : x)),
                          }));
                        }}
                        placeholder="View label (e.g. Front 3/4)"
                        className="rounded-[6px] border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-[13px] text-[#0D2B52]"
                      />
                      <input
                        value={img.alt}
                        onChange={(e) => {
                          const v = e.target.value;
                          setForm((p) => ({
                            ...p,
                            images: p.images.map((x, idx) => (idx === i ? { ...x, alt: v } : x)),
                          }));
                        }}
                        placeholder="Accessible alt text"
                        className="rounded-[6px] border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-[13px] text-[#0D2B52]"
                      />
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {i === 0 ? (
                        <span className="inline-flex items-center gap-1 rounded bg-[#237A2C] px-2 py-1 text-[11px] font-semibold text-white">
                          <Star className="h-3 w-3" />
                          Cover
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setAsCover(i)}
                          className="rounded border border-[#E2E8F0] px-2 py-1 text-[11px] font-medium text-[#0D2B52] hover:bg-[#F4F7FA] cursor-pointer"
                        >
                          Make cover
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={i === 0}
                        onClick={() => moveImage(i, -1)}
                        aria-label="Move photo up"
                        className="p-1.5 text-[#526071] hover:text-[#0D2B52] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={i === form.images.length - 1}
                        onClick={() => moveImage(i, 1)}
                        aria-label="Move photo down"
                        className="p-1.5 text-[#526071] hover:text-[#0D2B52] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({ ...p, images: p.images.filter((_, idx) => idx !== i) }))
                        }
                        aria-label="Remove photo"
                        className="p-1.5 text-[#526071] hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Specifications */}
          <section className="rounded-[10px] border border-[#E2E8F0] bg-white p-6 space-y-4">
            <div>
              <h2 className="text-[17px] font-bold text-[#0D2B52]">Confirmed Technical Specifications</h2>
              <p className="text-[13px] text-[#526071]">
                Leave any unverified field blank — blank fields are automatically omitted from the customer site.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {SPEC_FIELDS.map((field) => (
                <label key={field.key} className="block space-y-1.5">
                  <span className="text-[13px] font-medium text-[#0D2B52]">{field.label}</span>
                  <input
                    value={form.specs[field.key]}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((p) => ({ ...p, specs: { ...p.specs, [field.key]: val } }));
                    }}
                    placeholder={field.placeholder}
                    className="w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52] placeholder:text-[#94A3B8]"
                  />
                </label>
              ))}
            </div>
          </section>

          {/* Internal Notes */}
          <section className="rounded-[10px] border border-[#E2E8F0] bg-white p-6 space-y-2">
            <label className="block space-y-1.5">
              <span className="text-[15px] font-bold text-[#0D2B52]">Internal Dealer Notes (private)</span>
              <span className="block text-[12.5px] text-[#526071]">Never shown on the customer site.</span>
              <textarea
                rows={3}
                value={form.internalNotes}
                onChange={(e) => setForm((p) => ({ ...p, internalNotes: e.target.value }))}
                className="w-full rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0D2B52]"
              />
            </label>
          </section>
        </div>

        {/* Live Card Preview */}
        <aside className="xl:col-span-4">
          <div className="sticky top-8 space-y-3">
            <div className="text-[12px] font-semibold text-[#526071]">
              Live Customer Card Preview
            </div>
            <ModelCard model={previewModel} onViewDetails={() => {}} previewOnly />
            <div className="rounded-[8px] border border-[#E2E8F0] bg-white p-3.5 text-[12.5px] text-[#526071]">
              {form.status === 'published' ? (
                <span className="text-[#237A2C] font-medium">
                  Published — visible on Home, Our Models, and Compare after saving.
                </span>
              ) : (
                <span className="text-[#9A5B06] font-medium">
                  Hidden ({form.status}) — customers will not see this listing until status is changed to Published.
                </span>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Asset Library Picker Modal */}
      {mediaOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#091E3A]/60 p-4">
          <div role="dialog" aria-modal="true" className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
              <h2 className="text-[18px] font-bold text-[#0D2B52]">Select from Asset Library</h2>
              <button
                type="button"
                onClick={() => setMediaOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded border border-[#E2E8F0] text-[#0D2B52] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 overflow-y-auto p-5 sm:grid-cols-3 md:grid-cols-4">
              {mediaAssets.map((a) => {
                const alreadyAdded = form.images.some((i) => i.url === a.url);
                return (
                  <button
                    key={a.id}
                    type="button"
                    disabled={alreadyAdded}
                    onClick={() => addFromLibrary(a)}
                    className={`flex flex-col overflow-hidden rounded-[8px] border text-left transition-colors ${
                      alreadyAdded
                        ? 'border-[#237A2C] opacity-55 cursor-default'
                        : 'border-[#E2E8F0] hover:border-[#0D2B52] cursor-pointer'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full bg-[#F4F7FA] p-1 flex items-center justify-center">
                      <img src={a.url} alt={a.alt} className="h-full w-full object-contain" />
                    </div>
                    <div className="p-2 text-[11px]">
                      <div className="truncate font-semibold text-[#0D2B52]">{a.filename}</div>
                      <div className="truncate text-[#526071]">{alreadyAdded ? 'Already attached' : a.group}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
