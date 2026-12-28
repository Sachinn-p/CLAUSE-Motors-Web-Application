import { Scale, Check, ArrowUpRight } from 'lucide-react';
import type { RickshawModel } from '../../shared/types.js';
import { formatPriceRange, getCoverImage } from '../../shared/format.js';

interface ModelCardProps {
  model: RickshawModel;
  onViewDetails: (model: RickshawModel, triggerEl: HTMLButtonElement | null) => void;
  compared?: boolean;
  onToggleCompare?: (id: string) => void;
  priority?: boolean;
  previewOnly?: boolean;
}

export function ModelCard({
  model,
  onViewDetails,
  compared = false,
  onToggleCompare,
  priority = false,
  previewOnly = false,
}: ModelCardProps) {
  const cover = getCoverImage(model);
  const priceText = formatPriceRange(model.priceMin, model.priceMax);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[8px] border border-[#E2E8F0] bg-white transition-shadow duration-200 hover:shadow-[0_10px_30px_-18px_rgba(13,43,82,0.28)] hover:border-[#CBD5E1]">
      <button
        type="button"
        onClick={(e) => onViewDetails(model, e.currentTarget)}
        aria-label={`Inspect ${model.name}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#EEF2F6] text-left cursor-pointer"
      >
        {cover ? (
          <img
            src={cover.url}
            alt={cover.alt || `${model.name} electric rickshaw`}
            loading="eager"
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#F4F7FA] text-[13px] font-medium text-[#64748B]">
            No image uploaded
          </div>
        )}
      </button>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div className="space-y-1">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-[20px] font-bold tracking-[-0.02em] text-[#0D2B52]">
              {model.name}
            </h3>
            <span className="price-mono shrink-0 text-[12px] font-medium text-[#1456A0]">
              {model.code}
            </span>
          </div>
          <p className="text-[14px] text-[#526071]">
            {model.finish || model.category}
          </p>
        </div>

        <div className="mt-5 space-y-4 border-t border-[#E2E8F0] pt-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="price-mono text-[16px] font-semibold tracking-[-0.01em] text-[#0D2B52]">
              {priceText}
            </span>
            {model.images.length > 1 && (
              <span className="text-[12px] text-[#64748B]">
                {model.images.length} views
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => onViewDetails(model, e.currentTarget)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[6px] bg-[#0D2B52] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1456A0] cursor-pointer"
            >
              <span>View Details</span>
              <ArrowUpRight className="h-4 w-4 opacity-80" aria-hidden="true" />
            </button>

            {onToggleCompare && !previewOnly && (
              <button
                type="button"
                onClick={() => onToggleCompare(model.id)}
                aria-pressed={compared}
                aria-label={compared ? `Remove ${model.code} from compare` : `Add ${model.code} to compare`}
                title={compared ? 'Remove from compare' : 'Add to compare'}
                className={`inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[6px] border transition-colors cursor-pointer ${
                  compared
                    ? 'border-[#1456A0] bg-[#1456A0]/10 text-[#1456A0]'
                    : 'border-[#E2E8F0] bg-white text-[#526071] hover:border-[#0D2B52] hover:text-[#0D2B52]'
                }`}
              >
                {compared ? <Check className="h-4 w-4" aria-hidden="true" /> : <Scale className="h-4 w-4" aria-hidden="true" />}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
