import { useEffect, useRef, useState } from 'react';
import { Upload, Check, Copy, Trash2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import type { MediaAsset } from '../../../shared/types.js';

export function AdminMediaPage() {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const [deletingId, setDeletingId] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const load = async () => {
    try {
      setError('');
      const res = await api.getMedia();
      setAssets(res.assets);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load assets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError('');
    try {
      for (const file of Array.from(files)) {
        await api.uploadImage(file);
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleDelete = async (asset: MediaAsset) => {
    if (!window.confirm(`Delete ${asset.filename}? This cannot be undone.`)) return;
    setDeletingId(asset.id);
    setError('');
    try {
      await api.deleteMedia(asset.url);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setDeletingId('');
    }
  };

  const groups = Array.from(new Set(assets.map((a) => a.group)));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-[#0D2B52]">Asset Library</h1>
          <p className="mt-1 text-[14px] text-[#526071]">
            All imported Rev 03 vehicle photos, held BL 642 YAARI assets, and dealer uploads.
          </p>
        </div>
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            className="hidden"
            onChange={(e) => handleUpload(e.target.files)}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-[6px] bg-[#237A2C] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1B6222] disabled:opacity-60 cursor-pointer"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{uploading ? 'Uploading…' : 'Upload Images'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-[8px] border border-red-200 bg-red-50 px-4 py-2.5 text-[13.5px] text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-64 animate-pulse rounded-[10px] border border-[#E2E8F0] bg-white" />
      ) : (
        <div className="space-y-8">
          {groups.map((group) => {
            const list = assets.filter((a) => a.group === group);
            return (
              <section key={group} className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                  <h2 className="text-[16px] font-bold text-[#0D2B52]">{group}</h2>
                  <span className="text-[12px] text-[#526071]">{list.length} file(s)</span>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {list.map((a) => (
                    <div key={a.id} className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-white">
                      <div className="aspect-[4/3] w-full bg-[#F4F7FA] p-2 flex items-center justify-center border-b border-[#E2E8F0]">
                        <img src={a.url} alt={a.alt} loading="lazy" className="h-full w-full object-contain" />
                      </div>
                      <div className="p-3 space-y-2">
                        <div className="truncate text-[13px] font-semibold text-[#0D2B52]">{a.filename}</div>
                        <div className="flex items-center justify-between gap-2 text-[11.5px]">
                          <span className={a.public ? 'text-[#237A2C]' : 'text-[#9A5B06]'}>
                            {a.usedBy.length ? `Used: ${a.usedBy.join(', ')}` : 'Unused'}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await navigator.clipboard.writeText(a.url);
                                  setCopiedId(a.id);
                                  setTimeout(() => setCopiedId(''), 1800);
                                } catch {
                                  // ignore
                                }
                              }}
                              className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] px-2 py-0.5 text-[#526071] hover:text-[#0D2B52] cursor-pointer"
                            >
                              {copiedId === a.id ? <Check className="h-3 w-3 text-[#237A2C]" /> : <Copy className="h-3 w-3" />}
                              <span>{copiedId === a.id ? 'Copied' : 'URL'}</span>
                            </button>
                            <button
                              type="button"
                              disabled={deletingId === a.id || a.usedBy.length > 0}
                              title={a.usedBy.length ? `In use by ${a.usedBy.join(', ')}` : 'Delete image'}
                              onClick={() => handleDelete(a)}
                              className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] px-2 py-0.5 text-[#B42318] hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>{deletingId === a.id ? '…' : 'Delete'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
