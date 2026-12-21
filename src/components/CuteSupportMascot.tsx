"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Send, ShieldCheck, Sparkles, CheckCircle2,
  MessageCircle, Volume2, VolumeX, Mic, MicOff, Bot, UserCheck,
  PhoneCall, PhoneOff, AudioWaveform
} from "lucide-react";

interface CuteSupportMascotProps {
  currentUser: string;
  adminUsername: string;
  isAdmin?: boolean;
  onOpenAdminChat?: (initialMessage: string) => void;
  variant?: "card" | "floating";
}

interface AIChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  lang?: "bn" | "banglish" | "en";
}

const SUPPORT_DESK_ID = "BashaKhuji Support";

export const CuteSupportMascot: React.FC<CuteSupportMascotProps> = ({
  currentUser,
  adminUsername,
  isAdmin = false,
  variant = "card",
}) => {
  const [supportOpen, setSupportOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [activeMode, setActiveMode] = useState<"ai" | "live_call" | "admin">("ai");

  const [aiMessages, setAiMessages] = useState<AIChatMessage[]>([
    {
      id: "ai-welcome",
      role: "assistant",
      content:
        "Assalamu Alaikum! I am BashaKhuji AI. Tap 'Live Call' to talk face-to-face like ChatGPT Voice, or type your question in English or বাংলা below!",
      lang: "en",
    },
  ]);
  const [aiInput, setAiInput] = useState("");
  const [aiThinking, setAiThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [voiceLang, setVoiceLang] = useState<"bn-BD" | "en-US">("bn-BD");

  const recognitionRef = useRef<any>(null);
  const liveCallActiveRef = useRef<boolean>(false);
  const aiEndRef = useRef<HTMLDivElement | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const speechQueueAbortRef = useRef<boolean>(false);

  const [quickMsg, setQuickMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [supportMessages, setSupportMessages] = useState<any[]>([]);
  const [selectedUserForAdmin, setSelectedUserForAdmin] = useState<string>("");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const isUserAdmin =
    isAdmin ||
    currentUser.trim().toLowerCase() === adminUsername.trim().toLowerCase();

  useEffect(() => {
    setMounted(true);
    if (isUserAdmin) {
      setActiveMode("admin");
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, [isUserAdmin]);

  useEffect(() => {
    aiEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [aiMessages, aiThinking]);

  const stopAllAudio = useCallback(() => {
    speechQueueAbortRef.current = true;
    if (typeof window !== "undefined") {
      try {
        window.speechSynthesis?.cancel();
      } catch {}
    }
    if (audioPlayerRef.current) {
      try {
        audioPlayerRef.current.pause();
        audioPlayerRef.current.src = "";
        audioPlayerRef.current = null;
      } catch {}
    }
    setIsSpeaking(false);
  }, []);
  const speakClearNaturalVoice = useCallback(
    async (
      customText: string,
      langHint: "bn" | "banglish" | "en" = "en",
      onDone?: () => void
    ) => {
      if (typeof window === "undefined" || !voiceEnabled) {
        onDone?.();
        return;
      }

      stopAllAudio();
      speechQueueAbortRef.current = false;

      const cleanText = customText
        .replace(/[*#_`~]/g, "")
        .replace(/\s+/g, " ")
        .trim();

      if (!cleanText) {
        onDone?.();
        return;
      }

      const hasBanglaScript = /[\u0980-\u09FF]/.test(cleanText);
      const isBanglaSpeech = hasBanglaScript || langHint === "bn";
      const ttsLang = isBanglaSpeech ? "bn" : "en";

      const rawSentences = cleanText
        .split(/(?<=[.!?।])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);

      const chunks: string[] = [];
      for (const s of rawSentences) {
        if (s.length <= 180) {
          chunks.push(s);
        } else {
          for (let i = 0; i < s.length; i += 180) {
            chunks.push(s.slice(i, i + 180));
          }
        }
      }

      setIsSpeaking(true);

      for (const chunk of chunks) {
        if (speechQueueAbortRef.current) break;

        const playedViaServer = await new Promise<boolean>((resolve) => {
          try {
            const url = `/api/tts?text=${encodeURIComponent(chunk)}&lang=${ttsLang}`;
            const audio = new Audio(url);
            audioPlayerRef.current = audio;
            audio.onended = () => resolve(true);
            audio.onerror = () => resolve(false);
            audio.play().catch(() => resolve(false));
          } catch {
            resolve(false);
          }
        });

        if (!playedViaServer && !speechQueueAbortRef.current && "speechSynthesis" in window) {
          await new Promise<void>((resolve) => {
            try {
              const utterance = new SpeechSynthesisUtterance(chunk);
              const voices = window.speechSynthesis.getVoices();
              if (isBanglaSpeech) {
                const bnV = voices.find((v) => v.lang.toLowerCase().includes("bn"));
                if (bnV) utterance.voice = bnV;
                utterance.lang = "bn-BD";
              } else {
                const enV =
                  voices.find((v) => /google uk english female|jenny|aria|samantha|zira/i.test(v.name)) ||
                  voices.find((v) => v.lang.startsWith("en"));
                if (enV) utterance.voice = enV;
                utterance.lang = "en-US";
              }
              utterance.rate = 0.96;
              utterance.pitch = 1.1;
              utterance.onend = () => resolve();
              utterance.onerror = () => resolve();
              window.speechSynthesis.speak(utterance);
            } catch {
              resolve();
            }
          });
        }
      }

      setIsSpeaking(false);
      if (!speechQueueAbortRef.current) {
        onDone?.();
      }
    },
    [voiceEnabled, stopAllAudio]
  );
  const startListeningLoop = useCallback(
    (autoContinueCall: boolean) => {
      if (typeof window === "undefined") return;
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (!SpeechRecognition) {
        setLiveTranscript("Voice Mic works in Google Chrome or Microsoft Edge.");
        return;
      }

      try {
        recognitionRef.current?.abort?.();
        recognitionRef.current?.stop?.();
      } catch {}

      try {
        const recognition = new SpeechRecognition();
        recognition.lang = voiceLang;
        recognition.interimResults = true;
        recognition.continuous = false;
        recognition.maxAlternatives = 1;

        let finalCaptured = "";

        recognition.onstart = () => {
          setIsListening(true);
          setLiveTranscript(
            voiceLang === "bn-BD" ? "শুনছি... আপনি বলুন..." : "Listening... Speak now..."
          );
        };

        recognition.onresult = (event: any) => {
          let interim = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalCaptured += transcript;
            } else {
              interim += transcript;
            }
          }
          if (interim) setLiveTranscript(interim);
          if (finalCaptured.trim()) {
            const spoken = finalCaptured.trim();
            finalCaptured = "";
            setLiveTranscript(spoken);
            setIsListening(false);
            handleAskAIWithVoice(spoken, autoContinueCall);
          }
        };

        recognition.onerror = (event: any) => {
          setIsListening(false);
          const err = event?.error || "";
          if (err === "not-allowed" || err === "service-not-allowed") {
            setLiveTranscript("Mic permission blocked! Allow Mic in browser address bar.");
            liveCallActiveRef.current = false;
            return;
          }
          if (autoContinueCall && liveCallActiveRef.current) {
            setTimeout(() => {
              if (liveCallActiveRef.current) startListeningLoop(true);
            }, 600);
          }
        };

        recognition.onend = () => {
          setIsListening(false);
          if (autoContinueCall && liveCallActiveRef.current && !speechQueueAbortRef.current) {
            setTimeout(() => {
              if (liveCallActiveRef.current && !isSpeaking) {
                try {
                  recognition.start();
                } catch {}
              }
            }, 700);
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch {
        setIsListening(false);
      }
    },
    [voiceLang, isSpeaking]
  );
  const handleAskAIWithVoice = async (
    questionText: string,
    autoContinueCall = false
  ) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    const userMsg: AIChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    setAiMessages((prev) => [...prev, userMsg]);
    setAiInput("");
    setAiThinking(true);

    try {
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: aiMessages.slice(-8).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
      const data = await res.json();
      const replyText =
        data.reply || "আমি শুনছি, বলুন কীভাবে সাহায্য করতে পারি?";
      const replyLang: "bn" | "banglish" | "en" = data.lang || "en";

      const botMsg: AIChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: replyText,
        lang: replyLang,
      };
      setAiMessages((prev) => [...prev, botMsg]);
      setAiThinking(false);

      await speakClearNaturalVoice(replyText, replyLang, () => {
        if (autoContinueCall && liveCallActiveRef.current) {
          startListeningLoop(true);
        }
      });
    } catch {
      setAiThinking(false);
      const fallbackErr = "Network is a bit slow, please say that again!";
      setAiMessages((prev) => [
        ...prev,
        { id: `err-${Date.now()}`, role: "assistant", content: fallbackErr, lang: "en" },
      ]);
      if (autoContinueCall && liveCallActiveRef.current) {
        startListeningLoop(true);
      }
    }
  };

  const startLiveVoiceCall = () => {
    stopAllAudio();
    setActiveMode("live_call");
    liveCallActiveRef.current = true;
    startListeningLoop(true);
  };

  const endLiveVoiceCall = () => {
    liveCallActiveRef.current = false;
    setIsListening(false);
    setLiveTranscript("");
    try {
      recognitionRef.current?.abort?.();
      recognitionRef.current?.stop?.();
    } catch {}
    stopAllAudio();
    setActiveMode("ai");
  };
  const readKey = isUserAdmin
    ? "bk_support_read_admin"
    : `bk_support_read_user_${currentUser}`;

  const loadSupportMessages = useCallback(async () => {
    try {
      const res = await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "get_messages",
          payload: { user_name: SUPPORT_DESK_ID },
        }),
      });
      const json = await res.json();
      const all: any[] = json.data || [];

      if (isUserAdmin) {
        setSupportMessages(all);
        const incoming = all.filter((m) => m.sender_name !== SUPPORT_DESK_ID);
        const lastSeenCount = Number(localStorage.getItem(readKey) || "0");

        if (supportOpen && activeMode === "admin") {
          localStorage.setItem(readKey, String(incoming.length));
          setUnreadCount(0);
        } else {
          setUnreadCount(Math.max(0, incoming.length - lastSeenCount));
        }

        const users = Array.from(
          new Set(
            all
              .map((m) => (m.sender_name === SUPPORT_DESK_ID ? m.receiver_name : m.sender_name))
              .filter((u) => u && u !== SUPPORT_DESK_ID)
          )
        );
        if (users.length > 0 && !selectedUserForAdmin) {
          setSelectedUserForAdmin(users[0]);
        }
      } else {
        const mine = all.filter(
          (m) => m.sender_name === currentUser || m.receiver_name === currentUser
        );
        setSupportMessages(mine);
        const adminReplies = mine.filter((m) => m.sender_name === SUPPORT_DESK_ID);
        const lastSeenCount = Number(localStorage.getItem(readKey) || "0");

        if (supportOpen && activeMode === "admin") {
          localStorage.setItem(readKey, String(adminReplies.length));
          setUnreadCount(0);
        } else {
          setUnreadCount(Math.max(0, adminReplies.length - lastSeenCount));
        }
      }
    } catch {}
  }, [currentUser, isUserAdmin, selectedUserForAdmin, supportOpen, activeMode, readKey]);

  useEffect(() => {
    loadSupportMessages();
    const timer = setInterval(loadSupportMessages, 5000);
    return () => clearInterval(timer);
  }, [loadSupportMessages]);

  const handleOpenSupport = async () => {
    setSupportOpen(true);
    speakClearNaturalVoice(
      isUserAdmin
        ? "Assalamu Alaikum! Welcome back to Admin Support and AI Desk."
        : "Assalamu Alaikum! Tap Live Call to talk directly with me, or type your question below!",
      "en"
    );

    if (isUserAdmin) {
      setUnreadCount(0);
      const incoming = supportMessages.filter((m) => m.sender_name !== SUPPORT_DESK_ID);
      localStorage.setItem(readKey, String(incoming.length));
    }

    try {
      await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "mark_messages_read",
          payload: isUserAdmin
            ? { receiver_name: SUPPORT_DESK_ID }
            : { receiver_name: currentUser, sender_name: SUPPORT_DESK_ID },
        }),
      });
    } catch {}
    await loadSupportMessages();
  };
  const handleSendToAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickMsg.trim() || sending) return;
    const text = quickMsg.trim();
    setQuickMsg("");
    setSending(true);

    const payload = isUserAdmin
      ? {
          sender_name: SUPPORT_DESK_ID,
          receiver_name: selectedUserForAdmin,
          content: text,
        }
      : {
          sender_name: currentUser,
          receiver_name: SUPPORT_DESK_ID,
          content: text,
        };

    try {
      await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send_message",
          payload,
        }),
      });
      await loadSupportMessages();
    } catch {}
    setSending(false);
  };

  const RobotSVG = ({ sizeClass = "w-20 h-22" }: { sizeClass?: string }) => (
    <motion.div
      animate={{ y: [0, -4, 0] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      className={`${sizeClass} shrink-0 flex items-center justify-center`}
    >
      <svg viewBox="0 0 110 120" className="w-full h-full drop-shadow-md">
        <motion.g
          animate={{ rotate: [-6, 6, -6] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "55px 24px" }}
        >
          <line x1="55" y1="24" x2="55" y2="10" stroke="#93C5FD" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="55" cy="8" r="5" fill="#FACC15" />
        </motion.g>

        <rect x="18" y="34" width="8" height="16" rx="4" fill="#93C5FD" />
        <rect x="84" y="34" width="8" height="16" rx="4" fill="#93C5FD" />

        <rect x="24" y="22" width="62" height="44" rx="20" fill="#FFFFFF" />
        <rect x="31" y="29" width="48" height="28" rx="13" fill="#0F172A" />

        <motion.ellipse
          cx="44"
          cy="42"
          rx="4.5"
          ry="5.5"
          fill="#38BDF8"
          animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
          transition={{ duration: 4, repeat: Infinity, times: [0, 0.46, 0.5, 0.54, 1] }}
        />
        <motion.ellipse
          cx="66"
          cy="42"
          rx="4.5"
          ry="5.5"
          fill="#38BDF8"
          animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
          transition={{ duration: 4, repeat: Infinity, times: [0, 0.46, 0.5, 0.54, 1] }}
        />

        <path
          d="M 49 49 Q 55 54 61 49"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        <rect x="32" y="69" width="46" height="36" rx="16" fill="#FFFFFF" />
        <rect x="43" y="78" width="24" height="14" rx="7" fill="#DBEAFE" />
        <circle cx="55" cy="85" r="3.5" fill="#1D61E7" />

        <motion.g
          animate={{ rotate: [0, -24, 10, -20, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "80px 76px" }}
        >
          <rect x="80" y="62" width="11" height="22" rx="5.5" fill="#FFFFFF" />
        </motion.g>

        <rect x="19" y="72" width="11" height="20" rx="5.5" fill="#FFFFFF" />
      </svg>
    </motion.div>
  );
  const supportUsersList = isUserAdmin
    ? Array.from(
        new Set(
          supportMessages
            .map((m) => (m.sender_name === SUPPORT_DESK_ID ? m.receiver_name : m.sender_name))
            .filter((u) => u && u !== SUPPORT_DESK_ID)
        )
      )
    : [];

  const activeThreadMessages = isUserAdmin
    ? supportMessages.filter(
        (m) =>
          m.sender_name === selectedUserForAdmin ||
          m.receiver_name === selectedUserForAdmin
      )
    : supportMessages;

  const latestAiReply =
    [...aiMessages].reverse().find((m) => m.role === "assistant")?.content ||
    "আসসালামু আলাইকুম! আমি শুনছি, কথা বলুন...";

  const modalContent = (
    <AnimatePresence>
      {supportOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              endLiveVoiceCall();
              setSupportOpen(false);
            }}
            className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            className="relative w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl z-10 overflow-hidden flex flex-col max-h-[88vh]"
          >
            <div className="p-4 bg-gradient-to-r from-[#1D61E7] to-[#2563EB] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-extrabold">
                      {isUserAdmin ? "Admin Support & AI" : "BashaKhuji Smart AI"}
                    </h3>
                    <CheckCircle2 className="w-4 h-4 text-amber-300" />
                  </div>
                  <p className="text-[11px] text-blue-100">
                    ● Online • {activeMode === "live_call" ? "Live Voice Call Active" : activeMode === "ai" ? "AI Chat & Voice (EN / বাংলা)" : "Direct Admin Inbox"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (voiceEnabled) stopAllAudio();
                    setVoiceEnabled((v) => !v);
                  }}
                  title={voiceEnabled ? "Mute Voice" : "Unmute Voice"}
                  className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                >
                  {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    endLiveVoiceCall();
                    setSupportOpen(false);
                  }}
                  className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="px-3 py-2 bg-slate-100/90 border-b border-slate-200 grid grid-cols-3 gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (activeMode === "live_call") endLiveVoiceCall();
                  else setActiveMode("ai");
                }}
                className={`py-2 px-2 rounded-xl text-[11px] font-extrabold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                  activeMode === "ai"
                    ? "bg-white text-[#1D61E7] shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Bot className="w-3.5 h-3.5" />
                <span>AI Chat</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (activeMode === "live_call") endLiveVoiceCall();
                  else startLiveVoiceCall();
                }}
                className={`py-2 px-2 rounded-xl text-[11px] font-extrabold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                  activeMode === "live_call"
                    ? "bg-emerald-500 text-white shadow-xs"
                    : "bg-blue-50 text-[#1D61E7] hover:bg-blue-100"
                }`}
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Live Call</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (activeMode === "live_call") endLiveVoiceCall();
                  setActiveMode("admin");
                  if (!isUserAdmin) {
                    const adminReplies = supportMessages.filter((m) => m.sender_name === SUPPORT_DESK_ID);
                    localStorage.setItem(readKey, String(adminReplies.length));
                    setUnreadCount(0);
                  }
                }}
                className={`relative py-2 px-2 rounded-xl text-[11px] font-extrabold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                  activeMode === "admin"
                    ? "bg-white text-[#1D61E7] shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>{isUserAdmin ? `Inbox (${supportUsersList.length})` : "Admin"}</span>
                {unreadCount > 0 && activeMode !== "admin" && (
                  <span className="ml-0.5 px-1.5 py-0.2 bg-red-500 text-white text-[9px] rounded-full">
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>
            {activeMode === "live_call" ? (
              <div className="p-6 flex-1 flex flex-col items-center justify-between text-center bg-gradient-to-b from-slate-900 via-[#0F172A] to-[#1E3A8A] text-white min-h-[370px]">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-blue-200">Voice Language:</span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = voiceLang === "bn-BD" ? "en-US" : "bn-BD";
                      setVoiceLang(next);
                      try {
                        recognitionRef.current?.abort?.();
                      } catch {}
                      setTimeout(() => {
                        if (liveCallActiveRef.current) startListeningLoop(true);
                      }, 250);
                    }}
                    className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold cursor-pointer border border-white/20"
                  >
                    {voiceLang === "bn-BD" ? "বাংলা (Bangladesh)" : "English (US)"}
                  </button>
                </div>

                <div className="relative my-4 flex items-center justify-center">
                  <motion.div
                    animate={
                      isSpeaking
                        ? { scale: [1, 1.32, 1.05, 1.28, 1], opacity: [0.45, 0.85, 0.5, 0.8, 0.45] }
                        : isListening
                        ? { scale: [1, 1.24, 1], opacity: [0.45, 0.85, 0.45] }
                        : { scale: [1, 1.06, 1], opacity: [0.3, 0.5, 0.3] }
                    }
                    transition={{ duration: isSpeaking ? 1.0 : 1.4, repeat: Infinity, ease: "easeInOut" }}
                    className={`absolute w-40 h-40 rounded-full blur-xl ${
                      isSpeaking
                        ? "bg-cyan-400"
                        : isListening
                        ? "bg-emerald-400"
                        : "bg-blue-500"
                    }`}
                  />

                  <motion.div
                    onClick={() => {
                      stopAllAudio();
                      startListeningLoop(true);
                    }}
                    animate={
                      isSpeaking
                        ? { scale: [1, 1.12, 0.96, 1.1, 1] }
                        : isListening
                        ? { scale: [1, 1.09, 1] }
                        : { scale: 1 }
                    }
                    transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
                    className={`relative w-28 h-28 rounded-full shadow-2xl flex items-center justify-center border-2 border-white/40 cursor-pointer ${
                      isListening
                        ? "bg-gradient-to-tr from-emerald-500 via-teal-400 to-cyan-300"
                        : "bg-gradient-to-tr from-[#1D61E7] via-[#38BDF8] to-[#A5F3FC]"
                    }`}
                  >
                    <AudioWaveform className="w-11 h-11 text-white drop-shadow-md" />
                  </motion.div>
                </div>

                <div className="space-y-2 max-w-xs">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                    {aiThinking
                      ? "Thinking..."
                      : isSpeaking
                      ? "AI is Speaking..."
                      : isListening
                      ? voiceLang === "bn-BD"
                        ? "● শুনছি... এখন কথা বলুন"
                        : "● Listening... Speak now"
                      : "Tap Mic below to speak"}
                  </p>

                  {liveTranscript && (
                    <p className="text-xs text-cyan-100 italic bg-white/10 px-3 py-1.5 rounded-xl">
                      &ldquo;{liveTranscript}&rdquo;
                    </p>
                  )}

                  <p className="text-xs text-white/90 leading-relaxed line-clamp-3">
                    {latestAiReply}
                  </p>
                </div>

                <div className="flex items-center gap-4 pt-3">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      stopAllAudio();
                      startListeningLoop(true);
                    }}
                    title="Tap to Speak"
                    className={`p-3.5 rounded-full cursor-pointer shadow-lg ${
                      isListening
                        ? "bg-emerald-500 text-white animate-pulse"
                        : "bg-white/15 hover:bg-white/25 text-white"
                    }`}
                  >
                    <Mic className="w-5 h-5" />
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={endLiveVoiceCall}
                    className="px-5 py-3 rounded-full bg-red-500 hover:bg-red-600 text-white text-xs font-extrabold flex items-center gap-2 shadow-lg shadow-red-600/30 cursor-pointer"
                  >
                    <PhoneOff className="w-4 h-4" />
                    <span>End Call</span>
                  </motion.button>
                </div>
              </div>
            ) : activeMode === "ai" ? (
              <>
                <div className="p-4 flex-1 overflow-y-auto space-y-3 bg-slate-50/50 min-h-[240px]">
                  {aiMessages.map((m) => {
                    const isUser = m.role === "user";
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                      >
                        <span className="text-[10px] font-bold text-slate-400 px-1 mb-0.5">
                          {isUser ? currentUser : "BashaKhuji AI"}
                        </span>
                        <div
                          className={`max-w-[84%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                            isUser
                              ? "bg-[#1D61E7] text-white rounded-br-xs"
                              : "bg-white border border-slate-200 text-slate-800 rounded-bl-xs shadow-2xs"
                          }`}
                        >
                          {m.content}
                        </div>
                      </div>
                    );
                  })}

                  {aiThinking && (
                    <div className="flex items-start gap-2">
                      <div className="px-3.5 py-2 rounded-2xl bg-white border border-slate-200 text-xs text-slate-500 font-semibold animate-pulse">
                        Thinking...
                      </div>
                    </div>
                  )}
                  <div ref={aiEndRef} />
                </div>

                <div className="px-3 pt-2 pb-1 bg-white border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 shrink-0">
                  <button
                    type="button"
                    onClick={startLiveVoiceCall}
                    className="text-[#1D61E7] font-extrabold hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <PhoneCall className="w-3 h-3" /> Start Hands-Free Voice Call
                  </button>
                  <button
                    type="button"
                    onClick={() => setVoiceLang((prev) => (prev === "bn-BD" ? "en-US" : "bn-BD"))}
                    className="px-2 py-0.5 rounded-full bg-blue-50 text-[#1D61E7] font-extrabold cursor-pointer"
                  >
                    Mic: {voiceLang === "bn-BD" ? "বাংলা" : "English"}
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAskAIWithVoice(aiInput, false);
                  }}
                  className="p-3 pt-1.5 bg-white flex items-center gap-1.5 shrink-0"
                >
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      if (isListening) {
                        try {
                          recognitionRef.current?.stop();
                        } catch {}
                        setIsListening(false);
                      } else {
                        stopAllAudio();
                        startListeningLoop(false);
                      }
                    }}
                    title={isListening ? "Stop Listening" : "Speak Question"}
                    className={`p-2.5 rounded-full cursor-pointer shrink-0 transition-all ${
                      isListening
                        ? "bg-red-500 text-white animate-pulse shadow-md shadow-red-500/30"
                        : "bg-blue-50 hover:bg-blue-100 text-[#1D61E7]"
                    }`}
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </motion.button>

                  <input
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder={
                      isListening
                        ? "Listening... speak now..."
                        : "Ask anything in বাংলা or English..."
                    }
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-full px-3.5 py-2 text-xs outline-none focus:border-[#1D61E7]"
                  />

                  <motion.button
                    whileTap={{ scale: 0.94 }}
                    disabled={aiThinking || !aiInput.trim()}
                    type="submit"
                    className="p-2.5 rounded-full bg-[#1D61E7] hover:bg-blue-700 disabled:opacity-50 text-white cursor-pointer shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </motion.button>
                </form>
              </>
            ) : (
              <>
                {isUserAdmin && supportUsersList.length > 0 && (
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto shrink-0">
                    {supportUsersList.map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setSelectedUserForAdmin(u)}
                        className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${
                          selectedUserForAdmin === u
                            ? "bg-[#1D61E7] text-white"
                            : "bg-white text-slate-700 border border-slate-200"
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                )}

                <div className="p-4 flex-1 overflow-y-auto space-y-3 bg-slate-50/50 min-h-[220px]">
                  <div className="p-3 rounded-2xl bg-blue-50/90 border border-blue-100 text-xs text-slate-700 space-y-1">
                    <p className="font-extrabold text-[#1D61E7] flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> Assalamu Alaikum, {currentUser}!
                    </p>
                    <p className="leading-relaxed">
                      {isUserAdmin
                        ? "All direct user messages to Admin arrive here. Select a user tab above to reply!"
                        : "Send a direct message to our Founder & Admin team here. We will reply right to your inbox!"}
                    </p>
                  </div>

                  {activeThreadMessages.length === 0 ? (
                    <div className="text-center py-6 text-slate-400 text-xs flex flex-col items-center gap-1.5">
                      <MessageCircle className="w-6 h-6 text-slate-300" />
                      <p>No direct admin messages yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {activeThreadMessages.map((m, idx) => {
                        const isSupportSender = m.sender_name === SUPPORT_DESK_ID;
                        const isMine = isUserAdmin ? isSupportSender : !isSupportSender;
                        return (
                          <div
                            key={m.id || idx}
                            className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                          >
                            <span className="text-[10px] font-bold text-slate-400 px-1 mb-0.5">
                              {isSupportSender ? "Admin Support" : m.sender_name}
                            </span>
                            <div
                              className={`max-w-[82%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed ${
                                isMine
                                  ? "bg-[#1D61E7] text-white rounded-br-xs"
                                  : "bg-white border border-slate-200 text-slate-800 rounded-bl-xs"
                              }`}
                            >
                              {m.content}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {(!isUserAdmin || selectedUserForAdmin) && (
                  <form
                    onSubmit={handleSendToAdmin}
                    className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
                  >
                    <input
                      type="text"
                      required
                      value={quickMsg}
                      onChange={(e) => setQuickMsg(e.target.value)}
                      placeholder={
                        isUserAdmin
                          ? `Reply to ${selectedUserForAdmin} as Admin...`
                          : "Write a direct message to Admin..."
                      }
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-full px-4 py-2 text-xs outline-none focus:border-[#1D61E7]"
                    />
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      disabled={sending}
                      type="submit"
                      className="p-2.5 rounded-full bg-[#1D61E7] hover:bg-blue-700 text-white cursor-pointer shrink-0"
                    >
                      <Send className="w-4 h-4" />
                    </motion.button>
                  </form>
                )}
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      {variant === "floating" ? (
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={handleOpenSupport}
          aria-label="Need Help"
          className="fixed bottom-20 right-4 z-30 flex items-center gap-1.5 pl-2.5 pr-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#1D61E7] to-[#2563EB] text-white shadow-xl shadow-blue-600/35 border-2 border-white cursor-pointer"
        >
          <RobotSVG sizeClass="w-8 h-9" />
          <span className="text-[11px] font-extrabold tracking-tight">AI Help</span>
          {unreadCount > 0 && (
            <span className="ml-0.5 px-1.5 py-0.5 bg-red-500 text-white text-[9px] font-extrabold rounded-full animate-bounce">
              {unreadCount}
            </span>
          )}
        </motion.button>
      ) : (
        <motion.div
          whileHover={{ y: -2 }}
          onClick={handleOpenSupport}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1D61E7] via-[#2563EB] to-[#3B82F6] p-4 text-white shadow-lg shadow-blue-600/25 cursor-pointer select-none border border-blue-400/30"
        >
          {unreadCount > 0 && (
            <span className="absolute top-3 right-3 z-20 px-2 py-0.5 bg-red-500 text-white text-[10px] font-extrabold rounded-full shadow-md animate-bounce">
              {unreadCount} New
            </span>
          )}

          <div className="flex flex-col xl:flex-row items-center xl:items-center justify-between gap-2.5 text-center xl:text-left relative z-10">
            <div className="order-2 xl:order-1 space-y-1.5 xl:max-w-[60%]">
              <h4 className="text-sm font-extrabold leading-tight">
                {isUserAdmin ? "Support & AI" : "Need Help?"}
              </h4>
              <p className="text-[11px] text-blue-100 leading-snug">
                {isUserAdmin
                  ? `${supportUsersList.length} user chats & Live Voice AI`
                  : "Talk live with AI or message Admin!"}
              </p>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                className="mt-1 inline-flex items-center justify-center gap-1 bg-white text-[#1D61E7] font-extrabold text-[11px] px-3.5 py-1.5 rounded-full shadow-sm"
              >
                {isUserAdmin ? "Open Desk →" : "Live Talk →"}
              </motion.button>
            </div>

            <div className="order-1 xl:order-2">
              <RobotSVG sizeClass="w-16 h-18 xl:w-20 xl:h-22" />
            </div>
          </div>
        </motion.div>
      )}

      {mounted ? createPortal(modalContent, document.body) : null}
    </>
  );
};
