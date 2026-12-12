import { useState, useMemo, useEffect } from "react";
import { LANGUAGES, TRANSLATIONS } from "./i18n/translations";
import { sendChatMessage, checkBackendHealth } from "./api/client";
import { useTextToSpeech } from "./hooks/useTextToSpeech";
import Header from "./components/Header";
import ChatWindow from "./components/ChatWindow";
import VoiceInputBar from "./components/VoiceInputBar";
import EvidenceDrawer from "./components/EvidenceDrawer";
import SchemeExplorer from "./components/SchemeExplorer";

export default function App() {
  const [language, setLanguage] = useState("mr");
  const [activeTab, setActiveTab] = useState("chat");
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [backendStatus, setBackendStatus] = useState("checking");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeScheme, setActiveScheme] = useState(null);
  const [sessionId, setSessionId] = useState(() => `sess_${Date.now()}`);

  useEffect(() => {
    checkBackendHealth().then((res) => setBackendStatus(res.mode));
  }, []);

  const activeLangObj = useMemo(
    () => LANGUAGES.find((l) => l.code === language) || LANGUAGES[0],
    [language]
  );

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const tts = useTextToSpeech(activeLangObj.speechCode);

  const handleLanguageChange = (newLang) => {
    tts.stop();
    setLanguage(newLang);
  };

  const handleNewChat = () => {
    tts.stop();
    setMessages([]);
    setInput("");
    setActiveScheme(null);
    setSessionId(`sess_${Date.now()}`);
  };

  const handleMissingFieldClick = (scheme, field) => {
    const cleanField = field.replaceAll("_", " ");
    const prompts = {
      mr: `${scheme.name} साठी माझी ${cleanField} माहिती: `,
      hi: `${scheme.name} के लिए मेरी ${cleanField} जानकारी: `,
      en: `For ${scheme.name}, my ${cleanField} is: `,
    };

    setActiveTab("chat");
    setInput(prompts[language] || prompts.en);
  };

  const handleSend = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    tts.stop();
    setInput("");

    const userMsg = {
      id: `user_${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const data = await sendChatMessage({
        message: trimmed,
        language,
        sessionId,
      });

      const assistantMsg = {
        id: `bot_${Date.now()}`,
        role: "assistant",
        content: data.assistant_message,
        responseLanguage: data.response_language || language,
        extractedProfile: data.extracted_profile,
        results: data.results || [],
        notice: data.notice,
      };
      setMessages((prev) => [...prev, assistantMsg]);

      if (autoSpeak && data.assistant_message) {
        tts.speak(
          data.assistant_message,
          assistantMsg.id,
          data.response_language || activeLangObj.speechCode
        );
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: "assistant",
          content:
            language === "mr"
              ? "सर्व्हरशी संपर्क होऊ शकला नाही. कृपया पुन्हा प्रयत्न करा."
              : language === "hi"
              ? "सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।"
              : "Could not reach the server. Please try again.",
          results: [],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Header
        language={language}
        onLanguageChange={handleLanguageChange}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        autoSpeak={autoSpeak}
        onToggleAutoSpeak={() => {
          if (autoSpeak) tts.stop();
          setAutoSpeak((prev) => !prev);
        }}
        backendStatus={backendStatus}
        onNewChat={handleNewChat}
        hasMessages={messages.length > 0}
        t={t}
      />

      {activeTab === "chat" ? (
        <>
          <ChatWindow
            messages={messages}
            isLoading={isLoading}
            onQuickPrompt={handleSend}
            onViewEvidence={setActiveScheme}
            onMissingFieldClick={handleMissingFieldClick}
            tts={tts}
            t={t}
          />
          <VoiceInputBar
            value={input}
            onChange={setInput}
            onSend={handleSend}
            speechCode={activeLangObj.speechCode}
            isLoading={isLoading}
            t={t}
          />
        </>
      ) : (
        <SchemeExplorer
          onViewEvidence={setActiveScheme}
          onMissingFieldClick={handleMissingFieldClick}
          t={t}
        />
      )}

      <EvidenceDrawer
        scheme={activeScheme}
        onClose={() => setActiveScheme(null)}
        t={t}
      />
    </div>
  );
}