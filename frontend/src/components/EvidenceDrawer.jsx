import { X, ExternalLink, Calendar, FileText, ShieldCheck } from "lucide-react";

export default function EvidenceDrawer({ scheme, onClose, t }) {
  if (!scheme) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-ink/30 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-border bg-surface shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div>
            <p className="mb-1 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-sage">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.sourcesTitle}
            </p>
            <h2 className="font-serif text-lg font-medium leading-snug text-ink">
              {scheme.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-lg p-1.5 text-muted transition hover:bg-subtle hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto bg-canvas/50 p-5">
          {scheme.evidence?.map((item, idx) => (
            <div
              key={`${item.source_title}-${idx}`}
              className="rounded-xl border border-border bg-surface p-4"
            >
              <h3 className="text-sm font-semibold text-ink">
                {item.source_title}
              </h3>

              {item.quote && (
                <blockquote className="mt-3 border-l-2 border-accent/60 pl-3 font-serif text-[15px] italic leading-relaxed text-ink/90">
                  “{item.quote}”
                </blockquote>
              )}

              <div className="mt-3.5 flex flex-wrap items-center gap-3 text-xs text-muted">
                {item.page && (
                  <span className="inline-flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5" />
                    {t.page} {item.page}
                  </span>
                )}
                {item.verified_date && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {t.verifiedOn}: {item.verified_date}
                  </span>
                )}
              </div>

              {item.source_url && (
                <div className="mt-3.5 border-t border-border/70 pt-3">
                  <a
                    href={item.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent transition hover:text-accent-hover"
                  >
                    {t.openPortal}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="border-t border-border bg-surface px-5 py-3">
          <p className="text-[11px] leading-relaxed text-muted">
            {t.disclaimerShort}
          </p>
        </div>
      </aside>
    </div>
  );
}