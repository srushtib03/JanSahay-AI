import { useState, useEffect } from "react";
import { Search, SlidersHorizontal, Loader2, FolderOpen } from "lucide-react";
import { fetchSchemes } from "../api/client";
import SchemeCard from "./SchemeCard";

const CATEGORIES = ["All", "Agriculture", "Education", "Housing"];
const GOVERNMENTS = ["All", "Maharashtra State", "Central"];

export default function SchemeExplorer({
  onViewEvidence,
  onMissingFieldClick,
  t,
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [government, setGovernment] = useState("All");
  const [schemes, setSchemes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);

    fetchSchemes({ search, category, government })
      .then((data) => {
        if (active) setSchemes(data);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, government]);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
      <div className="mb-6 rounded-2xl border border-border bg-surface p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="h-10 w-full rounded-xl border border-border bg-canvas pl-10 pr-4 text-sm text-ink placeholder:text-muted/80 focus:border-ink/30 focus:bg-surface focus:outline-none"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{t.filters}:</span>
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-border bg-canvas px-3 py-1.5 text-xs font-medium text-ink focus:border-ink/30 focus:outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "All" ? t.allCategories : cat}
              </option>
            ))}
          </select>

          <select
            value={government}
            onChange={(e) => setGovernment(e.target.value)}
            className="rounded-lg border border-border bg-canvas px-3 py-1.5 text-xs font-medium text-ink focus:border-ink/30 focus:outline-none"
          >
            {GOVERNMENTS.map((gov) => (
              <option key={gov} value={gov}>
                {gov === "All" ? t.allGovernments : gov}
              </option>
            ))}
          </select>

          <span className="ml-auto text-xs text-muted">
            {schemes.length} {t.schemesCount}
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-5 w-5 animate-spin text-accent" />
        </div>
      ) : schemes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface py-12 text-center">
          <FolderOpen className="mx-auto mb-2.5 h-7 w-7 text-muted" />
          <p className="font-serif text-base text-ink">{t.noSchemesFound}</p>
          <p className="mt-1 text-xs text-muted">{t.tryClearingFilters}</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {schemes.map((scheme) => (
            <SchemeCard
              key={scheme.scheme_id}
              scheme={scheme}
              onViewEvidence={onViewEvidence}
              onMissingFieldClick={onMissingFieldClick}
              t={t}
            />
          ))}
        </div>
      )}
    </main>
  );
}