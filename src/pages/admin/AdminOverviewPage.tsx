import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, AlertCircle, ArrowRight, CheckCircle2, ImageOff } from 'lucide-react';
import { api, type AdminOverviewResponse } from '../../lib/api.js';
import { formatPriceRange } from '../../../shared/format.js';

export function AdminOverviewPage() {
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getAdminOverview()
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load overview.'));
  }, []);

  if (error) {
    return (
      <div className="rounded-[8px] border border-red-200 bg-red-50 p-4 text-[14px] text-red-800">
        {error}
      </div>
    );
  }

  if (!data) {
    return <div className="h-64 animate-pulse rounded-[10px] bg-white border border-[#E2E8F0]" />;
  }

  const missingPhotos = data.models.filter((m) => m.status === 'published' && m.images.length === 0);
  const holdModels = data.models.filter((m) => m.status === 'hold');

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-[#0D2B52]">Dashboard Overview</h1>
          <p className="mt-1 text-[14px] text-[#526071]">
            Shared inventory for {data.settings.companyName}. Updates publish directly to the customer site.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/models/new"
            className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#237A2C] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1B6222]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Model</span>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-5">
          <div className="text-[12px] font-medium text-[#526071]">Published Models</div>
          <div className="mt-1 font-[var(--font-display)] text-[32px] font-bold text-[#0D2B52]">
            {data.stats.published}
          </div>
          <div className="mt-1 text-[12px] text-[#237A2C]">Visible on customer pages</div>
        </div>

        <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-5">
          <div className="text-[12px] font-medium text-[#526071]">Hold / Draft</div>
          <div className="mt-1 font-[var(--font-display)] text-[32px] font-bold text-[#0D2B52]">
            {data.stats.hold + data.stats.draft}
          </div>
          <div className="mt-1 text-[12px] text-[#9A5B06]">Hidden until approved</div>
        </div>

        <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-5">
          <div className="text-[12px] font-medium text-[#526071]">Missing Photos</div>
          <div className="mt-1 font-[var(--font-display)] text-[32px] font-bold text-[#0D2B52]">
            {data.stats.missingPhotos}
          </div>
          <div className="mt-1 text-[12px] text-[#526071]">
            {missingPhotos.map((m) => m.code).join(', ') || 'All published have photos'}
          </div>
        </div>

        <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-5">
          <div className="text-[12px] font-medium text-[#526071]">Specs Pending</div>
          <div className="mt-1 font-[var(--font-display)] text-[32px] font-bold text-[#0D2B52]">
            {data.stats.specsPending}
          </div>
          <div className="mt-1 text-[12px] text-[#526071]">Add verified tech sheets</div>
        </div>
      </div>

      {/* Action Queue + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-bold text-[#0D2B52]">Items needing attention</h2>
              <Link to="/admin/models" className="text-[13px] font-semibold text-[#1456A0] hover:underline">
                Manage all
              </Link>
            </div>

            <div className="divide-y divide-[#E2E8F0]">
              {missingPhotos.map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-4 py-3.5">
                  <div className="flex items-start gap-3">
                    <ImageOff className="mt-0.5 h-4 w-4 shrink-0 text-[#9A5B06]" aria-hidden="true" />
                    <div>
                      <div className="text-[14px] font-semibold text-[#0D2B52]">
                        {m.name} <span className="price-mono text-[12px] font-normal text-[#526071]">({m.code})</span>
                      </div>
                      <div className="text-[12.5px] text-[#526071]">Published with placeholder — upload verified photos.</div>
                    </div>
                  </div>
                  <Link
                    to={`/admin/models/${m.id}`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-[6px] border border-[#E2E8F0] px-3 py-1.5 text-[12.5px] font-semibold text-[#1456A0] hover:bg-[#F4F7FA]"
                  >
                    <span>Upload</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}

              {holdModels.map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-4 py-3.5">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#9A5B06]" aria-hidden="true" />
                    <div>
                      <div className="text-[14px] font-semibold text-[#0D2B52]">{m.name}</div>
                      <div className="text-[12.5px] text-[#526071]">
                        On hold ({m.images.length} photos attached). Set price and publish when approved.
                      </div>
                    </div>
                  </div>
                  <Link
                    to={`/admin/models/${m.id}`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-[6px] bg-[#FEF6E7] px-3 py-1.5 text-[12.5px] font-semibold text-[#9A5B06] hover:bg-[#fdeccb]"
                  >
                    <span>Review</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}

              {!data.settings.directionsVerified && (
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#1456A0]" aria-hidden="true" />
                    <div>
                      <div className="text-[14px] font-semibold text-[#0D2B52]">Showroom map pin not yet verified</div>
                      <div className="text-[12.5px] text-[#526071]">
                        “Get Directions” stays hidden until the exact Kulpi showroom pin is confirmed.
                      </div>
                    </div>
                  </div>
                  <Link
                    to="/admin/settings"
                    className="inline-flex shrink-0 items-center gap-1 rounded-[6px] border border-[#E2E8F0] px-3 py-1.5 text-[12.5px] font-semibold text-[#0D2B52] hover:bg-[#F4F7FA]"
                  >
                    <span>Settings</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}

              {missingPhotos.length === 0 && holdModels.length === 0 && data.settings.directionsVerified && (
                <div className="flex items-center gap-2 py-4 text-[14px] text-[#237A2C]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>All launch models have photos and showroom directions are verified.</span>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-6 space-y-3">
            <h2 className="text-[17px] font-bold text-[#0D2B52]">Quick price snapshot</h2>
            <div className="divide-y divide-[#E2E8F0] text-[13.5px]">
              {data.models.map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-3 py-2.5">
                  <Link to={`/admin/models/${m.id}`} className="font-semibold text-[#0D2B52] hover:text-[#1456A0]">
                    <span className="price-mono text-[12px] text-[#1456A0] mr-2">{m.code}</span>
                    {m.finish}
                  </Link>
                  <span className="price-mono text-[#1E293B]">{formatPriceRange(m.priceMin, m.priceMax)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-6 space-y-4">
            <h2 className="text-[17px] font-bold text-[#0D2B52]">Recent activity</h2>
            <ol className="space-y-3.5">
              {data.activity.slice(0, 10).map((entry) => (
                <li key={entry.id} className="border-l-2 border-[#E2E8F0] pl-3.5">
                  <div className="text-[13px] font-medium text-[#0D2B52]">
                    {entry.action}: <span className="text-[#1456A0]">{entry.target}</span>
                  </div>
                  {entry.detail && <div className="text-[12px] text-[#526071]">{entry.detail}</div>}
                  <div className="mt-0.5 text-[11px] text-[#94A3B8]">
                    {new Date(entry.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
