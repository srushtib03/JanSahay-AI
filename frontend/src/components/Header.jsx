import {
  Landmark,
  MessageSquare,
  LayoutGrid,
  Volume2,
  VolumeX,
  RotateCcw,
} from "lucide-react";
import { LANGUAGES } from "../i18n/translations";

const STATUS_BADGE = {
  live: { label: "Live", dot: "bg-sage" },
  mock: { label: "Demo", dot: "bg-amber-600" },
  offline: { label: "Offline", dot: "bg-rose-600" },
};

export default function Header({
  language,
  onLanguageChange,
  activeTab,
  onTabChange,
  autoSpeak,
  onToggleAutoSpeak,
  backendStatus,
  onNewChat,
  hasMessages,
  t,
}) {
  const badge = STATUS_BADGE[backendStatus];

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-accent">
            <Landmark className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-lg font-medium tracking-tight text-ink">
                {t.appName}
              </h1>
              {badge && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2 py-0.5 text-[10px] font-medium text-muted">
                  <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                  {badge.label}
                </span>
              )}
            </div>
            <p className="text-[11px] text-muted">{t.tagline}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <nav className="flex items-center rounded-lg border border-border bg-subtle/70 p-0.5">
            <button
              type="button"
              onClick={() => onTabChange("chat")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                activeTab === "chat"
                  ? "bg-surface text-ink shadow-2xs"
                  : "text-muted hover:text-ink"
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              {t.tabChat}
            </button>
            <button
              type="button"
              onClick={() => onTabChange("browse")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                activeTab === "browse"
                  ? "bg-surface text-ink shadow-2xs"
                  : "text-muted hover:text-ink"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              {t.tabBrowse}
            </button>
          </nav>

          {activeTab === "chat" && hasMessages && (
            <button
              type="button"
              onClick={onNewChat}
              title="Reset chat"
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-muted transition hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleAutoSpeak}
            title={autoSpeak ? t.autoVoiceOn : t.autoVoiceOff}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              autoSpeak
                ? "border-accent/30 bg-accent-soft text-accent"
                : "border-border bg-surface text-muted hover:text-ink"
            }`}
          >
            {autoSpeak ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
          </button>

          <div className="flex items-center rounded-lg border border-border bg-subtle/70 p-0.5">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => onLanguageChange(lang.code)}
                className={`rounded-md px-2 py-1 text-xs font-medium transition ${
                  language === lang.code
                    ? "bg-ink text-surface"
                    : "text-muted hover:text-ink"
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-border/70 bg-subtle/40 px-4 py-1 text-center text-[11px] text-muted">
        {t.disclaimerShort}
      </div>
    </header>
  );
}