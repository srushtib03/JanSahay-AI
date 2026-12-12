import { useEffect } from "react";
import { Mic, MicOff, ArrowUp, AlertCircle } from "lucide-react";
import { useSpeechToText } from "../hooks/useSpeechToText";

export default function VoiceInputBar({
  value,
  onChange,
  onSend,
  speechCode,
  isLoading,
  t,
}) {
  const {
    isSupported,
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechToText(speechCode);

  useEffect(() => {
    if (transcript) {
      onChange(transcript);
    }
  }, [transcript, onChange]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!value.trim() || isLoading) return;
    if (isListening) stopListening();
    onSend(value.trim());
    resetTranscript();
  };

  const toggleMic = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="sticky bottom-0 z-20 bg-gradient-to-t from-canvas via-canvas/95 to-transparent px-4 pb-4 pt-3">
      <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
        {error && (
          <div className="mb-2 flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs text-rose-700">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{t.micError}</span>
          </div>
        )}

        <div className="flex items-center gap-2 rounded-2xl border border-border bg-surface p-2 shadow-sm transition focus-within:border-ink/30">
          {isSupported && (
            <button
              type="button"
              onClick={toggleMic}
              disabled={isLoading}
              aria-label={isListening ? "Stop listening" : "Start voice input"}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                isListening
                  ? "animate-pulse bg-rose-50 text-rose-600"
                  : "text-muted hover:bg-subtle hover:text-ink"
              }`}
            >
              {isListening ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>
          )}

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={isListening ? t.listening : t.inputPlaceholder}
            disabled={isLoading}
            className="h-9 flex-1 bg-transparent px-1 text-sm text-ink placeholder:text-muted/80 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!value.trim() || isLoading}
            aria-label={t.send}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-surface transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}