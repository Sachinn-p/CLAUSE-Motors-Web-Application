import { type FormEvent, useState } from "react";
import type { Category, ToastType } from "../../types/index.js";

interface CategoryRowProps {
  category: Category | null;
  onSave: (id: string, name: string) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onNotify: (message: string, type?: ToastType) => void;
}

function CategoryRow({ category, onSave, onDelete, onNotify }: CategoryRowProps) {
  const [name, setName] = useState(category?.name || "");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSave(category?.id || "", name);
      if (!category) setName("");
      onNotify(category ? "Category renamed." : "Category added.", "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save category.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (): Promise<void> => {
    if (!category || !onDelete) return;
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
    <form className="mt-4 max-w-2xl" onSubmit={handleSubmit}>
      {error && (
        <div
          className="mb-3 rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm font-semibold text-danger"
          role="alert"
        >
          {error}
        </div>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label
          className="grid flex-1 gap-1.5 text-sm font-semibold text-navy"
          htmlFor={`cat-${category?.id || "new"}`}
        >
          {category ? "Category name" : "New category"}
          <input
            id={`cat-${category?.id || "new"}`}
            className="form-input"
            value={name}
            maxLength={50}
            required
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            className="btn-primary flex-1 sm:flex-none"
            type="submit"
            disabled={saving || deleting}
          >
            {saving ? "Saving..." : category ? "Rename" : "Add category"}
          </button>

          {category && onDelete && !confirmDelete && (
            <button
              type="button"
              disabled={saving || deleting}
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center justify-center rounded-full border border-danger-border bg-danger-bg px-4 py-3 text-sm font-bold text-danger transition-colors hover:bg-danger hover:text-white"
            >
              Delete
            </button>
          )}

          {category && onDelete && confirmDelete && (
            <>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleDelete()}
                className="inline-flex items-center justify-center rounded-full bg-danger px-4 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
              >
                {deleting ? "Deleting..." : "Confirm delete"}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(false)}
                className="btn-alt !px-4 !py-3 !text-sm"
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
  onSave: (id: string, name: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onNotify: (message: string, type?: ToastType) => void;
}

export function CategoriesManager({
  categories,
  onSave,
  onDelete,
  onNotify,
}: CategoriesManagerProps) {
  return (
    <details className="group panel-card">
      <summary className="panel-summary">Categories ({categories.length})</summary>
      {categories.map((cat) => (
        <CategoryRow
          key={cat.id}
          category={cat}
          onSave={onSave}
          onDelete={onDelete}
          onNotify={onNotify}
        />
      ))}
      <CategoryRow category={null} onSave={onSave} onNotify={onNotify} />
    </details>
  );
}
