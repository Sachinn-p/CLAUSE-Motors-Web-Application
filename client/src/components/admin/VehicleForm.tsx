import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import type { Category, ToastType, Vehicle, VehiclePayload } from "../../types/index.js";
import { MAX_VEHICLE_IMAGES, SPEC_NAMES } from "../../utils/constants.js";
import { imageSrc, resizeImageToJpegDataUrl } from "../../utils/format.js";

interface VehicleFormState {
  category: string;
  code: string;
  min: string;
  max: string;
  description: string;
  specs: Record<string, string>;
  images: string[];
  approved: boolean;
}

function buildInitialState(
  vehicle: Vehicle | null,
  categories: Category[],
): VehicleFormState {
  const specs: Record<string, string> = {};
  for (const name of SPEC_NAMES) {
    specs[name] = vehicle?.specs?.[name] || "";
  }
  if (vehicle?.specs && typeof vehicle.specs === "object") {
    for (const [k, v] of Object.entries(vehicle.specs)) {
      if (!(k in specs)) specs[k] = String(v ?? "");
    }
  }
  return {
    category: vehicle?.category ?? categories[0]?.id ?? "",
    code: vehicle?.code || "",
    min: vehicle?.min !== undefined ? String(vehicle.min) : "",
    max: vehicle?.max !== undefined ? String(vehicle.max) : "",
    description: vehicle?.description || "",
    specs,
    images: Array.isArray(vehicle?.images) ? [...vehicle.images] : [],
    approved: Boolean(vehicle?.approved),
  };
}

interface VehicleFormProps {
  vehicle: Vehicle | null;
  categories: Category[];
  onSave: (id: string, payload: VehiclePayload) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onCancel?: () => void;
  onNotify: (message: string, type?: ToastType) => void;
}

export function VehicleForm({
  vehicle,
  categories,
  onSave,
  onDelete,
  onCancel,
  onNotify,
}: VehicleFormProps) {
  const [form, setForm] = useState<VehicleFormState>(() =>
    buildInitialState(vehicle, categories),
  );
  const [processingPhotos, setProcessingPhotos] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formId = vehicle?.id || "new";

  useEffect(() => {
    setForm(buildInitialState(vehicle, categories));
    setConfirmDelete(false);
    setError("");
  }, [vehicle, categories]);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setError("");
    if (files.length + form.images.length > MAX_VEHICLE_IMAGES) {
      setError(`Maximum ${MAX_VEHICLE_IMAGES} images. Remove an existing photo first.`);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setProcessingPhotos(true);
    try {
      const encoded: string[] = [];
      for (const file of files) {
        encoded.push(await resizeImageToJpegDataUrl(file));
      }
      setForm((prev) => ({ ...prev, images: [...prev.images, ...encoded] }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to process selected image.");
    } finally {
      setProcessingPhotos(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const makeCover = (index: number): void => {
    setForm((prev) => {
      const next = [...prev.images];
      const [chosen] = next.splice(index, 1);
      next.unshift(chosen);
      return { ...prev, images: next };
    });
  };

  const removeImage = (index: number): void => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError("");
    if (form.images.length === 0) {
      setError("Add at least one photo before saving.");
      return;
    }

    setSaving(true);
    try {
      await onSave(vehicle?.id || "", {
        category: form.category,
        code: form.code,
        min: Number(form.min),
        max: Number(form.max),
        description: form.description,
        specs: form.specs,
        images: form.images,
        approved: form.approved,
      });
      if (!vehicle) {
        setForm(buildInitialState(null, categories));
      }
      onNotify(
        vehicle ? `Model ${form.code} updated.` : `Model ${form.code} added.`,
        "success",
      );
      onCancel?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save model.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (): Promise<void> => {
    if (!vehicle || !onDelete) return;
    setError("");
    setDeleting(true);
    try {
      await onDelete(vehicle.id);
      setConfirmDelete(false);
      onNotify(`Model ${vehicle.code} deleted.`, "success");
      onCancel?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete model.");
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  };

  const specKeys = Object.keys(form.specs);

  return (
    <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
        <div>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="mb-1.5 inline-flex items-center gap-1 text-xs font-bold text-green hover:underline"
            >
              ← Back to models
            </button>
          )}
          <h2 className="text-xl font-bold tracking-tight text-navy">
            {vehicle ? `Edit CLAUSE ${vehicle.code}` : "Add new model"}
          </h2>
        </div>

        {vehicle && (
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${
              form.approved
                ? "border-success-border bg-success-bg text-success"
                : "border-warning-border bg-warning-bg text-warning"
            }`}
          >
            {form.approved ? "Approved" : "Draft"}
          </span>
        )}
      </div>

      <form className="mt-5 grid max-w-4xl gap-6" onSubmit={handleSubmit}>
        {error && (
          <div
            className="rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm font-semibold text-danger"
            role="alert"
          >
            {error}
          </div>
        )}

        <section className="grid gap-4">
          <h3 className="text-xs font-bold tracking-wider text-muted uppercase">
            Basic information &amp; pricing
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label
              className="grid gap-1.5 text-sm font-semibold text-navy"
              htmlFor={`cat-select-${formId}`}
            >
              Category
              <select
                id={`cat-select-${formId}`}
                className="form-input !py-2.5 !text-sm"
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, category: e.target.value }))
                }
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </label>

            <label
              className="grid gap-1.5 text-sm font-semibold text-navy"
              htmlFor={`code-${formId}`}
            >
              Model code
              <input
                id={`code-${formId}`}
                className="form-input !py-2.5 !text-sm"
                placeholder="e.g. ASI016"
                value={form.code}
                maxLength={48}
                required
                onChange={(e) => setForm((prev) => ({ ...prev, code: e.target.value }))}
              />
            </label>

            <label
              className="grid gap-1.5 text-sm font-semibold text-navy"
              htmlFor={`min-${formId}`}
            >
              Minimum price (₹)
              <input
                id={`min-${formId}`}
                type="number"
                className="form-input !py-2.5 !text-sm"
                min={1}
                max={99999999}
                required
                value={form.min}
                onChange={(e) => setForm((prev) => ({ ...prev, min: e.target.value }))}
              />
            </label>

            <label
              className="grid gap-1.5 text-sm font-semibold text-navy"
              htmlFor={`max-${formId}`}
            >
              Maximum price (₹)
              <input
                id={`max-${formId}`}
                type="number"
                className="form-input !py-2.5 !text-sm"
                min={1}
                max={99999999}
                required
                value={form.max}
                onChange={(e) => setForm((prev) => ({ ...prev, max: e.target.value }))}
              />
            </label>
          </div>

          <label
            className="grid gap-1.5 text-sm font-semibold text-navy"
            htmlFor={`desc-${formId}`}
          >
            Description
            <textarea
              id={`desc-${formId}`}
              className="form-input min-h-[110px] resize-y !text-sm"
              maxLength={1200}
              placeholder="Short summary shown on the model detail page..."
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
            />
          </label>
        </section>

        <section className="grid gap-4 border-t border-border-subtle pt-5">
          <h3 className="text-xs font-bold tracking-wider text-muted uppercase">
            Specifications
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {specKeys.map((label) => (
              <label
                key={label}
                className="grid gap-1.5 text-sm font-semibold text-navy"
                htmlFor={`spec-${formId}-${label}`}
              >
                {label}
                <input
                  id={`spec-${formId}-${label}`}
                  className="form-input !py-2.5 !text-sm"
                  maxLength={160}
                  value={form.specs[label] || ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      specs: { ...prev.specs, [label]: e.target.value },
                    }))
                  }
                />
              </label>
            ))}
          </div>
        </section>

        <section className="grid gap-4 border-t border-border-subtle pt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-xs font-bold tracking-wider text-muted uppercase">
              Photos ({form.images.length}/{MAX_VEHICLE_IMAGES})
            </h3>
            <span className="text-xs text-muted">First image is used as the cover photo.</span>
          </div>

          {form.images.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {form.images.map((file, idx) => (
                <div
                  key={`${file.slice(0, 24)}-${idx}`}
                  className={`rounded-xl border p-2 ${
                    idx === 0
                      ? "border-green bg-green-light/30"
                      : "border-border-subtle bg-mist"
                  }`}
                >
                  <img
                    src={imageSrc(file)}
                    alt={`Preview ${idx + 1}`}
                    className="block h-28 w-full rounded-lg bg-white object-contain"
                  />
                  <div className="mt-2 flex justify-between gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => makeCover(idx)}
                      className="rounded-md border border-border-subtle bg-white px-2 py-1 text-xs font-bold text-green hover:bg-green-light"
                    >
                      {idx === 0 ? "Cover" : "Set cover"}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="rounded-md border border-border-subtle bg-white px-2 py-1 text-xs font-bold text-danger hover:bg-danger-bg"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <label
            className="grid gap-1.5 text-sm font-semibold text-navy"
            htmlFor={`files-${formId}`}
          >
            Upload photos (JPEG, PNG or WebP)
            <input
              ref={fileInputRef}
              id={`files-${formId}`}
              type="file"
              className="form-input !py-2 !text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-mist file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-navy hover:file:bg-green-light"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={processingPhotos || form.images.length >= MAX_VEHICLE_IMAGES}
              onChange={handleFileChange}
            />
          </label>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-5">
          <label
            className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border-subtle bg-mist/60 px-4 py-3 text-sm font-semibold text-navy"
            htmlFor={`approved-${formId}`}
          >
            <input
              id={`approved-${formId}`}
              type="checkbox"
              className="h-4.5 w-4.5 accent-green"
              checked={form.approved}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, approved: e.target.checked }))
              }
            />
            Approved for public display
          </label>

          <div className="flex flex-wrap items-center gap-2.5">
            {onCancel && (
              <button
                type="button"
                disabled={saving || deleting}
                onClick={onCancel}
                className="btn-alt !rounded-xl !px-5 !py-3 !text-sm"
              >
                Cancel
              </button>
            )}

            <button
              className="btn-primary !rounded-xl !px-6 !py-3 !text-sm"
              type="submit"
              disabled={saving || deleting || processingPhotos}
            >
              {processingPhotos
                ? "Processing photos..."
                : saving
                  ? "Saving..."
                  : vehicle
                    ? "Save changes"
                    : "Create model"}
            </button>

            {vehicle && onDelete && !confirmDelete && (
              <button
                type="button"
                disabled={saving || deleting || processingPhotos}
                onClick={() => setConfirmDelete(true)}
                className="rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm font-bold text-danger transition-colors hover:bg-danger hover:text-white"
              >
                Delete
              </button>
            )}

            {vehicle && onDelete && confirmDelete && (
              <>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => void handleDelete()}
                  className="rounded-xl bg-danger px-4 py-3 text-sm font-bold text-white hover:opacity-90"
                >
                  {deleting ? "Deleting..." : "Confirm delete"}
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setConfirmDelete(false)}
                  className="btn-alt !rounded-xl !px-4 !py-3 !text-sm"
                >
                  Keep
                </button>
              </>
            )}
          </div>
        </section>
      </form>
    </div>
  );
}
