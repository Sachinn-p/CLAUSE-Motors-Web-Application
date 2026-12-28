import type { SiteSettings } from "../types/index.js";

interface ContactActionsProps {
  site: SiteSettings;
  onDark?: boolean;
  compact?: boolean;
  fullWidthOnMobile?: boolean;
}

export function ContactActions({
  site,
  onDark = false,
  compact = false,
  fullWidthOnMobile = false,
}: ContactActionsProps) {
  const sizeClass = compact ? "!px-4 !py-2.5 !text-[13px]" : "";
  const flexClass = fullWidthOnMobile ? "flex-1 basis-[140px] sm:flex-none" : "";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <a
        className={`${onDark ? "btn-lime" : "btn-primary"} ${sizeClass} ${flexClass}`}
        href={`tel:+${site.phone}`}
      >
        <svg
          viewBox="0 0 24 24"
          width="17"
          height="17"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M4 3h4l2 5-3 2q2 5 7 7l2-3 5 2v4q0 2-4 1Q4 18 3 7q-1-4 1-4Z" />
        </svg>
        Call now
      </a>
      <a
        className={`btn-alt ${sizeClass} ${flexClass}`}
        href={`https://wa.me/${site.whatsapp}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        WhatsApp ↗
      </a>
    </div>
  );
}
