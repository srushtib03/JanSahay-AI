import { useState, useEffect, useCallback } from "react";

const LANG_TO_SPEECH = {
  mr: "mr-IN",
  hi: "hi-IN",
  en: "en-IN",
};

function pickBestVoice(voices, targetLang) {
  if (!voices.length) return null;

  const base = targetLang.split("-")[0].toLowerCase();

  // 1. Exact locale match (e.g., mr-IN, hi-IN, en-IN)
  const exact = voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase());
  if (exact) return exact;

  // 2. Same language prefix (e.g., mr, hi)
  const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(base));
  if (prefix) return prefix;

  // 3. Devanagari fallback: if Marathi voice isn't installed, use Hindi (hi-IN)
  if (base === "mr") {
    const hindiVoice =
      voices.find((v) => v.lang.toLowerCase() === "hi-in") ||
      voices.find((v) => v.lang.toLowerCase().startsWith("hi"));
    if (hindiVoice) return hindiVoice;
  }

  // 4. Fallback to Indian English if available
  return (
    voices.find((v) => v.lang.toLowerCase() === "en-in") ||
    voices[0]
  );
}

export function useTextToSpeech(speechCode = "mr-IN") {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingId, setSpeakingId] = useState(null);
  const [voices, setVoices] = useState([]);

  const isSupported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!isSupported) return;

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (available.length > 0) {
        setVoices(available);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [isSupported]);

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setSpeakingId(null);
  }, [isSupported]);

  const speak = useCallback(
    (text, id = null, langOverride = null) => {
      if (!isSupported || !text) return;

      window.speechSynthesis.cancel();

      const targetLang =
        LANG_TO_SPEECH[langOverride] || langOverride || speechCode;

      // Always read the freshest voices list from the browser
      const liveVoices = window.speechSynthesis.getVoices();
      const pool = liveVoices.length > 0 ? liveVoices : voices;
      const matchedVoice = pickBestVoice(pool, targetLang);

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = matchedVoice ? matchedVoice.lang : targetLang;
      utterance.rate = 0.95;

      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
        setSpeakingId(id);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        setSpeakingId(null);
      };

      utterance.onerror = () => {
        setIsSpeaking(false);
        setSpeakingId(null);
      };

      window.speechSynthesis.speak(utterance);
    },
    [isSupported, speechCode, voices]
  );

  return {
    isSupported,
    isSpeaking,
    speakingId,
    speak,
    stop,
  };
}