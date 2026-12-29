import { type FormEvent, useState } from "react";
import type { Category, ToastType, Vehicle } from "../../types/index.js";

interface CategoryRowProps {
  category: Category;
  vehicleCount: number;
  onSave: (id: string, name: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onNotify: (message: string, type?: ToastType) => void;
}

function CategoryRow({
  category,
  vehicleCount,
  onSave,
  onDelete,
  onNotify,
}: CategoryRowProps) {
  const [name, setName] = useState(category.name);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");

  const dirty = name.trim() !== category.name;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSave(category.id, name);
      onNotify("Category renamed.", "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save category.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (): Promise<void> => {
    setError("");
    setDeleting(true);
    try {
      await onDelete(category.id);
      setConfirmDelete(false);
      onNotify(`Category "${category.name}" deleted.`, "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete category.");
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <form className="p-4 sm:p-5" onSubmit={handleSubmit}>
      {error && (
        <div
          className="mb-3 rounded-xl border border-danger-border bg-danger-bg px-4 py-2.5 text-sm font-semibold text-danger"
          role="alert"
        >
          {error}
        </div>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
          <label className="sr-only" htmlFor={`cat-${category.id}`}>
            Category name
          </label>
          <input
            id={`cat-${category.id}`}
            className="form-input !py-2.5 !text-sm sm:max-w-sm"
            value={name}
            maxLength={50}
            required
            onChange={(e) => setName(e.target.value)}
          />
          <span className="inline-flex w-fit shrink-0 items-center rounded-full bg-mist px-3 py-1 text-xs font-bold text-muted">
            {vehicleCount} {vehicleCount === 1 ? "model" : "models"}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            className="btn-primary !rounded-xl !px-4 !py-2.5 !text-xs"
            type="submit"
            disabled={saving || deleting || !dirty}
          >
            {saving ? "Saving..." : "Rename"}
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              disabled={saving || deleting || vehicleCount > 0}
              title={
                vehicleCount > 0
                  ? "Reassign or delete models in this category first."
                  : "Delete category"
              }
              onClick={() => setConfirmDelete(true)}
              className="rounded-xl border border-danger-border bg-danger-bg px-4 py-2.5 text-xs font-bold text-danger transition-colors hover:bg-danger hover:text-white disabled:opacity-45"
            >
              Delete
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleDelete()}
                className="rounded-xl bg-danger px-4 py-2.5 text-xs font-bold text-white hover:opacity-90"
              >
                {deleting ? "Deleting..." : "Confirm"}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(false)}
                className="rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-xs font-bold text-navy hover:bg-mist"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </form>
  );
}

interface CategoriesManagerProps {
  categories: Category[];
  vehicles: Vehicle[];
  onSave: (id: string, name: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onNotify: (message: string, type?: ToastType) => void;
}

export function CategoriesManager({
  categories,
  vehicles,
  onSave,
  onDelete,
  onNotify,
}: CategoriesManagerProps) {
  const [newName, setNewName] = useState("");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");

  const handleAdd = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setAddError("");
    setAdding(true);
    try {
      await onSave("", newName);
      setNewName("");
      onNotify("Category added.", "success");
    } catch (err) {
      setAddError(err instanceof Error ? err.message : "Unable to add category.");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-xs sm:p-6">
        <h2 className="text-lg font-bold tracking-tight text-navy">Add a category</h2>
        <p className="mt-1 text-sm text-muted">
          Organise models by vehicle type (e.g., E-Rickshaw, E-Loader, Passenger Cart).
        </p>
        <form className="mt-4 flex flex-col gap-3 sm:flex-row" onSubmit={handleAdd}>
          <label className="sr-only" htmlFor="cat-new">
            New category
          </label>
          <input
            id="cat-new"
            className="form-input !py-2.5 !text-sm sm:max-w-sm"
            placeholder="e.g. E-Loader"
            value={newName}
            maxLength={50}
            required
            onChange={(e) => setNewName(e.target.value)}
          />
          <button
            className="btn-primary !rounded-xl !px-5 !py-2.5 !text-sm sm:w-fit"
            type="submit"
            disabled={adding}
          >
            {adding ? "Adding..." : "+ Add category"}
          </button>
        </form>
        {addError && (
          <div
            className="mt-3 rounded-xl border border-danger-border bg-danger-bg px-4 py-2.5 text-sm font-semibold text-danger"
            role="alert"
          >
            {addError}
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-xs">
        <div className="border-b border-border-subtle px-5 py-4">
          <h3 className="text-base font-bold text-navy">
            Existing categories ({categories.length})
          </h3>
        </div>
        <div className="divide-y divide-border-subtle">
          {categories.map((cat) => (
            <CategoryRow
              key={cat.id}
              category={cat}
              vehicleCount={vehicles.filter((v) => v.category === cat.id).length}
              onSave={onSave}
              onDelete={onDelete}
              onNotify={onNotify}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
