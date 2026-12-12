import { useEffect, useRef } from "react";
import { Volume2, Square, ArrowUpRight, Loader2 } from "lucide-react";
import SchemeCard from "./SchemeCard";

export default function ChatWindow({
  messages,
  isLoading,
  onQuickPrompt,
  onViewEvidence,
  onMissingFieldClick,
  tts,
  t,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  if (messages.length === 0) {
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-12">
        <div className="mb-8 text-center">
          <p className="mb-2 text-xs font-medium uppercase tracking-widest text-accent">
            {t.appName}
          </p>
          <h2 className="font-serif text-2xl font-normal leading-snug text-ink sm:text-3xl">
            {t.welcomeTitle}
          </h2>
          <p className="mt-2.5 text-sm text-muted">{t.welcomeSubtitle}</p>
        </div>

        <div className="grid gap-2.5">
          {t.quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onQuickPrompt(prompt)}
              className="group flex items-center justify-between gap-4 rounded-xl border border-border bg-surface px-4 py-3.5 text-left text-sm text-ink transition hover:border-accent/50 hover:bg-accent-soft/30"
            >
              <span className="leading-relaxed">{prompt}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
            </button>
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-6">
      {messages.map((msg) => {
        const isUser = msg.role === "user";
        const isThisSpeaking = tts.isSpeaking && tts.speakingId === msg.id;

        return (
          <div
            key={msg.id}
            className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
          >
            {isUser ? (
              <div className="max-w-[85%] rounded-2xl bg-subtle px-4 py-2.5 text-sm leading-relaxed text-ink">
                {msg.content}
              </div>
            ) : (
              <div className="w-full space-y-4">
                <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
                  <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink">
                    {msg.content}
                  </p>

                  {msg.extractedProfile &&
                    Object.keys(msg.extractedProfile).length > 0 && (
                      <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-border/70 pt-3">
                        <span className="text-[11px] font-medium text-muted">
                          {t.detectedProfile}:
                        </span>
                        {Object.entries(msg.extractedProfile).map(
                          ([key, val]) =>
                            val && (
                              <span
                                key={key}
                                className="rounded-md bg-subtle px-2 py-0.5 text-xs font-medium text-ink"
                              >
                                {String(val)}
                              </span>
                            )
                        )}
                      </div>
                    )}

                  {tts.isSupported && (
                    <div className="mt-3 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          isThisSpeaking
                            ? tts.stop()
                            : tts.speak(
                                msg.content,
                                msg.id,
                                msg.responseLanguage
                              )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-muted transition hover:bg-subtle hover:text-ink"
                      >
                        {isThisSpeaking ? (
                          <>
                            <Square className="h-3 w-3 fill-current text-accent" />
                            {t.stopSpeaking}
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3.5 w-3.5" />
                            {t.speak}
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {msg.results?.length > 0 && (
                  <div className="space-y-3">
                    {msg.results.map((scheme) => (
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
              </div>
            )}
          </div>
        );
      })}

      {isLoading && (
        <div className="flex items-center gap-2 text-xs text-muted">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
          <span>Checking verified guidelines...</span>
        </div>
      )}

      <div ref={bottomRef} />
    </main>
  );
}