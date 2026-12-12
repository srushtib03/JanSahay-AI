import {
  CheckCircle2,
  AlertCircle,
  XCircle,
  FileText,
  BookOpen,
  Plus,
} from "lucide-react";

const STATUS_STYLES = {
  POTENTIAL_MATCH: {
    badge: "bg-sage-soft text-sage border-sage/20",
    Icon: CheckCircle2,
  },
  NEEDS_INFORMATION: {
    badge: "bg-amber-50 text-amber-800 border-amber-200/80",
    Icon: AlertCircle,
  },
  NOT_MATCHED: {
    badge: "bg-rose-50 text-rose-800 border-rose-200/80",
    Icon: XCircle,
  },
};

export default function SchemeCard({
  scheme,
  onViewEvidence,
  onMissingFieldClick,
  t,
}) {
  const statusConfig =
    STATUS_STYLES[scheme.eligibility_status] || STATUS_STYLES.NEEDS_INFORMATION;
  const StatusIcon = statusConfig.Icon;
  const statusLabel =
    t.statuses[scheme.eligibility_status] || scheme.eligibility_status;

  return (
    <article className="rounded-2xl border border-border bg-surface p-5 transition hover:border-ink/20">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-muted">
            <span>{scheme.government}</span>
            <span>·</span>
            <span>{scheme.category}</span>
          </div>
          <h3 className="font-serif text-base font-medium leading-snug text-ink sm:text-lg">
            {scheme.name}
          </h3>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusConfig.badge}`}
        >
          <StatusIcon className="h-3.5 w-3.5" />
          {statusLabel}
        </span>
      </div>

      {scheme.benefits_summary && (
        <p className="mt-3 rounded-xl bg-canvas px-3.5 py-2.5 text-sm leading-relaxed text-ink/90">
          <span className="font-semibold text-ink">{t.benefits}: </span>
          {scheme.benefits_summary}
        </p>
      )}

      {scheme.missing_fields?.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-medium text-muted">{t.missingInfo}</p>
          <div className="flex flex-wrap gap-1.5">
            {scheme.missing_fields.map((field) => (
              <button
                key={field}
                type="button"
                onClick={() => onMissingFieldClick?.(scheme, field)}
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-canvas px-2.5 py-1 text-xs font-medium text-ink transition hover:border-accent/60 hover:bg-accent-soft hover:text-accent"
              >
                <Plus className="h-3 w-3" />
                {field.replaceAll("_", " ")}
              </button>
            ))}
          </div>
        </div>
      )}

      {scheme.required_documents?.length > 0 && (
        <div className="mt-4">
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
            <FileText className="h-3.5 w-3.5" />
            {t.requiredDocs}
          </p>
          <ul className="list-inside list-disc space-y-0.5 text-xs leading-relaxed text-ink/80">
            {scheme.required_documents.map((doc) => (
              <li key={doc}>{doc}</li>
            ))}
          </ul>
        </div>
      )}

      {scheme.evidence?.length > 0 && (
        <div className="mt-4 border-t border-border/70 pt-3">
          <button
            type="button"
            onClick={() => onViewEvidence(scheme)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent transition hover:text-accent-hover"
          >
            <BookOpen className="h-3.5 w-3.5" />
            {t.viewEvidence} ({scheme.evidence.length})
          </button>
        </div>
      )}
    </article>
  );
}