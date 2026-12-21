"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Phone,
  PhoneCall,
  PhoneOff,
  PhoneIncoming,
  ImagePlus,
  Send,
  FileText,
  Mic,
  MicOff,
  Check,
  CheckCheck,
  Search,
  User,
  MessageSquare,
  ExternalLink,
  MoreVertical,
  Trash2,
} from "lucide-react";
import { PropertyPost } from "./FeedEngine";
import {
  supabase,
  fetchAllRegisteredProfiles,
} from "./SupabaseServerless";

interface ChatMsg {
  id: string;
  from: "other" | "me";
  type: "text" | "photos" | "pdf" | "voice";
  text: string;
  time: string;
  isRead?: boolean;
  isSynced?: boolean;
}

interface ChatPageProps {
  currentUserName: string;
  initialPartnerName: string;
  activeProperty: PropertyPost | null;
  allPosts: PropertyPost[];
  onBackHome: () => void;
  onViewListing: (p: PropertyPost) => void;
  onOpenUserProfile: (ownerName: string, ownerPhone: string) => void;
}

export const ChatPageView: React.FC<ChatPageProps> = ({
  currentUserName,
  initialPartnerName,
  activeProperty,
  allPosts,
  onBackHome,
  onViewListing,
  onOpenUserProfile,
}) => {
  const [selectedPartner, setSelectedPartner] = useState<string>(initialPartnerName);
  const [peopleSearch, setPeopleSearch] = useState("");
  const [registeredUsers, setRegisteredUsers] = useState<
    { user_name: string; avatar_img?: string; avatar_url?: string }[]
  >(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem("bk_cached_members_v1");
        if (cached) return JSON.parse(cached);
      } catch {}
    }
    return [];
  });
  const [hiddenPartners, setHiddenPartners] = useState<string[]>([]);
  const [openMenuFor, setOpenMenuFor] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [recording, setRecording] = useState(false);

  const [callState, setCallState] = useState<"idle" | "calling" | "incoming" | "connected">("idle");
  const [callPeerName, setCallPeerName] = useState<string>("");
  const [isMuted, setIsMuted] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);

  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [allUserThreads, setAllUserThreads] = useState<any[]>([]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const ringIntervalRef = useRef<any>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const callStateRef = useRef(callState);
  callStateRef.current = callState;
  const callPeerRef = useRef(callPeerName);
  callPeerRef.current = callPeerName;
  const stopRingtone = useCallback(() => {
    if (ringIntervalRef.current) {
      clearInterval(ringIntervalRef.current);
      ringIntervalRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  }, []);

  const startRingtone = useCallback(
    (mode: "incoming" | "outgoing") => {
      stopRingtone();
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;

        const playBeep = () => {
          if (!audioCtxRef.current) return;
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);

          if (mode === "incoming") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(660, now);
            osc.frequency.setValueAtTime(880, now + 0.18);
            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
            osc.start(now);
            osc.stop(now + 0.55);
          } else {
            osc.type = "sine";
            osc.frequency.setValueAtTime(440, now);
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
            osc.start(now);
            osc.stop(now + 0.45);
          }
        };

        playBeep();
        ringIntervalRef.current = setInterval(playBeep, mode === "incoming" ? 1300 : 2000);
      } catch {}
    },
    [stopRingtone]
  );

  const cleanupCallMedia = useCallback(() => {
    stopRingtone();
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = null;
    }
    setIsMuted(false);
    setCallSeconds(0);
    setCallState("idle");
    setCallPeerName("");
  }, [stopRingtone]);
  const sendCallSignal = useCallback(
    async (targetUser: string, payload: Record<string, any>) => {
      const ch = supabase.channel(`bk_call_${targetUser}`);
      await ch.subscribe();
      await ch.send({
        type: "broadcast",
        event: "call_signal",
        payload: { from: currentUserName, ...payload },
      });
      setTimeout(() => {
        supabase.removeChannel(ch);
      }, 1500);
    },
    [currentUserName]
  );

  const createPeerConnection = useCallback(
    async (targetUser: string) => {
      const pc = new RTCPeerConnection({
        iceServers: [{ urls: "stun:https://google.com" }],
      });
      pcRef.current = pc;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      localStreamRef.current = stream;
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      pc.ontrack = (event) => {
        if (remoteAudioRef.current && event.streams[0]) {
          remoteAudioRef.current.srcObject = event.streams[0];
          remoteAudioRef.current.play().catch(() => {});
        }
      };

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          sendCallSignal(targetUser, {
            signalType: "ice",
            candidate: event.candidate,
          });
        }
      };

      return pc;
    },
    [sendCallSignal]
  );

  const startAudioCall = async () => {
    if (!selectedPartner || callState !== "idle") return;
    const target = selectedPartner;
    setCallPeerName(target);
    setCallState("calling");
    startRingtone("outgoing");

    try {
      const pc = await createPeerConnection(target);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await sendCallSignal(target, {
        signalType: "offer",
        sdp: offer,
      });
    } catch {
      alert("Please allow microphone permission in your browser to make a live audio call.");
      cleanupCallMedia();
    }
  };

  const acceptIncomingCall = async () => {
    if (!callPeerName || !pcRef.current) return;
    stopRingtone();
    try {
      const answer = await pcRef.current.createAnswer();
      await pcRef.current.setLocalDescription(answer);
      await sendCallSignal(callPeerName, {
        signalType: "answer",
        sdp: answer,
      });
      setSelectedPartner(callPeerName);
      setCallState("connected");
    } catch {
      cleanupCallMedia();
    }
  };

  const endOrRejectCall = async () => {
    const target = callPeerRef.current;
    if (target) {
      await sendCallSignal(target, { signalType: "end" });
    }
    cleanupCallMedia();
  };

  const toggleMute = () => {
    if (!localStreamRef.current) return;
    const nextMute = !isMuted;
    localStreamRef.current.getAudioTracks().forEach((t) => {
      t.enabled = !nextMute;
    });
    setIsMuted(nextMute);
  };

  useEffect(() => {
    const myChannel = supabase
      .channel(`bk_call_${currentUserName}`)
      .on("broadcast", { event: "call_signal" }, async ({ payload }) => {
        if (!payload || payload.from === currentUserName) return;
        const sender = payload.from;

        if (payload.signalType === "offer") {
          if (callStateRef.current !== "idle") {
            sendCallSignal(sender, { signalType: "busy" });
            return;
          }
          try {
            setCallPeerName(sender);
            setCallState("incoming");
            startRingtone("incoming");
            const pc = await createPeerConnection(sender);
            await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
          } catch {
            cleanupCallMedia();
          }
        } else if (payload.signalType === "answer") {
          if (pcRef.current && callStateRef.current === "calling") {
            stopRingtone();
            await pcRef.current.setRemoteDescription(new RTCSessionDescription(payload.sdp));
            setCallState("connected");
          }
        } else if (payload.signalType === "ice") {
          if (pcRef.current && payload.candidate) {
            try {
              await pcRef.current.addIceCandidate(new RTCIceCandidate(payload.candidate));
            } catch {}
          }
        } else if (payload.signalType === "end" || payload.signalType === "busy") {
          cleanupCallMedia();
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(myChannel);
    };
  }, [currentUserName, createPeerConnection, cleanupCallMedia, sendCallSignal, startRingtone, stopRingtone]);

  useEffect(() => {
    if (callState !== "connected") {
      setCallSeconds(0);
      return;
    }
    const timer = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [callState]);
  const syncAllIncomingAsRead = useCallback(async () => {
    try {
      const res = await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "get_messages",
          payload: { user_name: currentUserName },
        }),
      });
      const json = await res.json();
      const rows = json.data || [];
      setAllUserThreads(rows);
      const incoming = rows.filter((m: any) => m.receiver_name === currentUserName);
      if (typeof window !== "undefined") {
        localStorage.setItem(`bk_msg_read_count_${currentUserName}`, String(incoming.length));
      }
    } catch {}
  }, [currentUserName]);

  useEffect(() => {
    if (initialPartnerName) {
      setSelectedPartner(initialPartnerName);
      setHiddenPartners((prev) => prev.filter((x) => x !== initialPartnerName));
    }
  }, [initialPartnerName]);

  useEffect(() => {
    syncAllIncomingAsRead();
    const threadPoll = setInterval(syncAllIncomingAsRead, 3000);
    return () => clearInterval(threadPoll);
  }, [syncAllIncomingAsRead]);

  useEffect(() => {
    const syncUsers = () => {
      fetchAllRegisteredProfiles().then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setRegisteredUsers(list);
          try {
            localStorage.setItem("bk_cached_members_v1", JSON.stringify(list));
          } catch {}
        }
      });
    };
    syncUsers();
    const interval = setInterval(syncUsers, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!selectedPartner) {
      setMessages([]);
      return;
    }

    const markActiveRead = () => {
      fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "mark_messages_read",
          payload: { receiver_name: currentUserName, sender_name: selectedPartner },
        }),
      }).catch(() => {});
    };

    markActiveRead();

    const loadChat = () => {
      fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "get_messages",
          payload: { userA: currentUserName, userB: selectedPartner },
        }),
      })
        .then((r) => r.json())
        .then((json) => {
          const rows = json.data;
          if (!Array.isArray(rows)) return;
          const hasUnreadFromPartner = rows.some(
            (r: any) => r.sender_name === selectedPartner && !r.is_read
          );
          if (hasUnreadFromPartner) {
            markActiveRead();
          }
          const formatted: ChatMsg[] = rows.map((r: any) => ({
            id: String(r.id),
            from: r.sender_name === currentUserName ? "me" : "other",
            type: (r.msg_type as any) || "text",
            text: r.content,
            isRead: Boolean(r.is_read),
            isSynced: true,
            time: new Date(r.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          }));
          setMessages((prev) => {
            const pendingUnsynced = prev.filter((m) => m.from === "me" && !m.isSynced);
            if (formatted.length === 0 && pendingUnsynced.length > 0) return prev;
            return formatted;
          });
          syncAllIncomingAsRead();
        })
        .catch(() => {});
    };

    loadChat();
    const poll = setInterval(loadChat, 2500);
    return () => clearInterval(poll);
  }, [currentUserName, selectedPartner, syncAllIncomingAsRead]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);
  const directoryPeople = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        phone: string;
        postsCount: number;
        avatar?: string;
        lastMsg?: string;
        unreadCount: number;
        lastTs: number;
      }
    >();
    const q = peopleSearch.trim().toLowerCase();

    registeredUsers.forEach((u) => {
      const isHidden = !q && hiddenPartners.includes(u.user_name);
      if (u.user_name && u.user_name !== currentUserName && !isHidden) {
        map.set(u.user_name, {
          name: u.user_name,
          phone: "01700-000000",
          postsCount: 0,
          avatar: u.avatar_url || u.avatar_img,
          unreadCount: 0,
          lastTs: 0,
        });
      }
    });

    allPosts.forEach((p) => {
      const isHidden = !q && hiddenPartners.includes(p.ownerName);
      if (p.ownerName && p.ownerName !== currentUserName && !isHidden) {
        const prev = map.get(p.ownerName);
        map.set(p.ownerName, {
          name: p.ownerName,
          phone: p.ownerPhone || prev?.phone || "01700-000000",
          postsCount: (prev?.postsCount || 0) + 1,
          avatar: prev?.avatar,
          unreadCount: prev?.unreadCount || 0,
          lastTs: prev?.lastTs || 0,
        });
      }
    });

    allUserThreads.forEach((m: any) => {
      const other = m.sender_name === currentUserName ? m.receiver_name : m.sender_name;
      if (!other || other === currentUserName) return;
      const isHidden = !q && hiddenPartners.includes(other);
      if (isHidden) return;

      const existing = map.get(other) || {
        name: other,
        phone: "01700-000000",
        postsCount: 0,
        unreadCount: 0,
        lastTs: 0,
      };

      const isIncomingUnread =
        m.receiver_name === currentUserName && !m.is_read && selectedPartner !== other;
      const previewLabel =
        m.msg_type === "photos"
          ? "Sent a photo"
          : m.msg_type === "voice"
          ? "Sent a voice note"
          : m.msg_type === "pdf"
          ? `File: ${m.content}`
          : m.content;
      const prefix = m.sender_name === currentUserName ? "You: " : "";
      const msgTs = Number(String(m.id || "").split("_")[1]) || Date.now();

      map.set(other, {
        ...existing,
        lastMsg: `${prefix}${previewLabel}`,
        unreadCount: existing.unreadCount + (isIncomingUnread ? 1 : 0),
        lastTs: Math.max(existing.lastTs, msgTs),
      });
    });

    const list = Array.from(map.values()).sort((a, b) => b.lastTs - a.lastTs);
    if (!q) return list;

    return list.filter((person) => person.name.toLowerCase().includes(q));
  }, [registeredUsers, allPosts, allUserThreads, currentUserName, peopleSearch, hiddenPartners, selectedPartner]);

  const partnerInfo = useMemo(() => {
    const ownerPost = allPosts.find((p) => p.ownerName === selectedPartner);
    const contextProp =
      activeProperty && activeProperty.ownerName === selectedPartner ? activeProperty : null;
    return {
      phone: ownerPost?.ownerPhone || contextProp?.ownerPhone || "01700-000000",
      property: contextProp,
      postsCount: allPosts.filter((p) => p.ownerName === selectedPartner).length,
    };
  }, [selectedPartner, allPosts, activeProperty]);

  const nowTime = () =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const sendDirectToDb = async (msgPayload: Record<string, any>) => {
    try {
      const res = await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send_message", payload: msgPayload }),
      });
      const json = await res.json();
      return json.data || null;
    } catch {
      return null;
    }
  };

  const handleDeleteConversation = async (partnerName: string) => {
    setOpenMenuFor(null);
    setHiddenPartners((prev) => [...prev, partnerName]);
    if (selectedPartner === partnerName) {
      setSelectedPartner("");
      setMessages([]);
    }
    try {
      await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete_conversation",
          payload: { userA: currentUserName, userB: partnerName },
        }),
      });
    } catch {}
  };

  const handleDeleteSingleMessage = async (msgId: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== msgId));
    try {
      await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete_message",
          payload: { id: msgId },
        }),
      });
    } catch {}
  };

  const handleSendText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !selectedPartner) return;
    const content = text.trim();
    const tempId = `temp_${Date.now()}`;
    setText("");
    setMessages((prev) => [
      ...prev,
      { id: tempId, from: "me", type: "text", text: content, time: nowTime(), isRead: false, isSynced: false },
    ]);
    const saved = await sendDirectToDb({
      sender_name: currentUserName,
      receiver_name: selectedPartner,
      property_title: partnerInfo.property?.title || "",
      msg_type: "text",
      content,
    });
    if (saved?.id) {
      setMessages((prev) =>
        prev.map((m) => (m.id === tempId ? { ...m, id: String(saved.id), isSynced: true } : m))
      );
      syncAllIncomingAsRead();
    }
  };

  const handleFileAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedPartner) return;

    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== "string") return;
        const img = new Image();
        img.onload = async () => {
          const canvas = document.createElement("canvas");
          const scale = Math.min(1, 520 / img.width);
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL("image/jpeg", 0.72);
            const tempId = `temp_${Date.now()}`;
            setMessages((prev) => [
              ...prev,
              {
                id: tempId,
                from: "me",
                type: "photos",
                text: dataUrl,
                time: nowTime(),
                isRead: false,
                isSynced: false,
              },
            ]);
            const saved = await sendDirectToDb({
              sender_name: currentUserName,
              receiver_name: selectedPartner,
              msg_type: "photos",
              content: dataUrl,
            });
            if (saved?.id) {
              setMessages((prev) =>
                prev.map((m) => (m.id === tempId ? { ...m, id: String(saved.id), isSynced: true } : m))
              );
              syncAllIncomingAsRead();
            }
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    } else {
      const tempId = `temp_${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        { id: tempId, from: "me", type: "pdf", text: file.name, time: nowTime(), isRead: false, isSynced: false },
      ]);
      const saved = await sendDirectToDb({
        sender_name: currentUserName,
        receiver_name: selectedPartner,
        msg_type: "pdf",
        content: file.name,
      });
      if (saved?.id) {
        setMessages((prev) =>
          prev.map((m) => (m.id === tempId ? { ...m, id: String(saved.id), isSynced: true } : m))
        );
        syncAllIncomingAsRead();
      }
    }
  };

  const toggleVoice = async () => {
    if (!selectedPartner) return;
    if (!recording) {
      setRecording(true);
    } else {
      setRecording(false);
      const label = "Voice Note (0:09 sec)";
      const tempId = `temp_${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        { id: tempId, from: "me", type: "voice", text: label, time: nowTime(), isRead: false, isSynced: false },
      ]);
      const saved = await sendDirectToDb({
        sender_name: currentUserName,
        receiver_name: selectedPartner,
        msg_type: "voice",
        content: label,
      });
      if (saved?.id) {
        setMessages((prev) =>
          prev.map((m) => (m.id === tempId ? { ...m, id: String(saved.id), isSynced: true } : m))
        );
        syncAllIncomingAsRead();
      }
    }
  };
  return (
    <div
      onClick={() => setOpenMenuFor(null)}
      className="relative bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[75vh] lg:h-[calc(100vh-6.8rem)]"
    >
      <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" />

      <AnimatePresence>
        {callState === "incoming" && (
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -24, scale: 0.95 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[9999] w-[92%] max-w-sm bg-slate-900 text-white rounded-3xl p-4 shadow-2xl border border-slate-700 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 animate-bounce">
                <PhoneIncoming className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                  Incoming Audio Call
                </p>
                <p className="text-sm font-extrabold truncate">{callPeerName}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={endOrRejectCall}
                title="Decline"
                className="w-10 h-10 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer shadow-md"
              >
                <PhoneOff className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={acceptIncomingCall}
                title="Accept Call"
                className="w-10 h-10 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center cursor-pointer shadow-md animate-pulse"
              >
                <PhoneCall className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className={`${
          selectedPartner ? "hidden lg:flex" : "flex"
        } lg:col-span-4 border-r border-slate-200/80 flex-col bg-white h-full`}
      >
        <div className="p-4 border-b border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">Messages</h2>
            <span className="text-[11px] font-bold text-[#1D61E7] bg-blue-50 px-2.5 py-0.5 rounded-full">
              {directoryPeople.length} Members
            </span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              name="bk_people_chat_search"
              autoComplete="off"
              value={peopleSearch}
              onChange={(e) => setPeopleSearch(e.target.value)}
              placeholder="Search member name..."
              className="w-full bg-[#F1F5F9] focus:bg-white border border-transparent focus:border-[#1D61E7] rounded-xl py-2.5 pl-10 pr-3 text-xs font-medium outline-none transition-all"
            />
          </div>
        </div>

        <div className="flex-1 p-2.5 space-y-1 overflow-y-auto">
          {directoryPeople.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-10">
              No other members found yet. Search any member name here!
            </p>
          ) : (
            directoryPeople.map((person) => {
              const active = selectedPartner === person.name;
              const av =
                person.avatar ||
                (typeof window !== "undefined" ? localStorage.getItem(`bk_avatar_${person.name}`) : "") ||
                "";
              return (
                <div
                  key={person.name}
                  onClick={() => {
                    setHiddenPartners((prev) => prev.filter((x) => x !== person.name));
                    setPeopleSearch("");
                    setSelectedPartner(person.name);
                  }}
                  className={`relative p-3 rounded-2xl flex items-center justify-between cursor-pointer transition-all pro-lift ${
                    active
                      ? "bg-[#1D61E7] text-white shadow-sm shadow-blue-500/20"
                      : person.unreadCount > 0
                      ? "bg-blue-50/70 hover:bg-blue-50 text-slate-900"
                      : "hover:bg-slate-50 text-slate-900"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1 pr-2">
                    <div className="relative shrink-0">
                      <div
                        className={`w-10 h-10 rounded-full font-extrabold text-xs flex items-center justify-center overflow-hidden ${
                          active ? "bg-white text-[#1D61E7]" : "bg-blue-100 text-[#1D61E7]"
                        }`}
                      >
                        {av ? (
                          <img src={av} alt={person.name} className="w-full h-full object-cover" />
                        ) : (
                          person.name.slice(0, 2).toUpperCase()
                        )}
                      </div>
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-extrabold truncate">{person.name}</p>
                      <p
                        className={`text-[11px] truncate ${
                          active
                            ? "text-blue-100"
                            : person.unreadCount > 0
                            ? "font-extrabold text-[#1D61E7]"
                            : person.lastMsg
                            ? "font-semibold text-slate-600"
                            : "text-slate-500"
                        }`}
                      >
                        {person.lastMsg
                          ? person.lastMsg
                          : person.postsCount > 0
                          ? `${person.postsCount} Active Listings`
                          : "BashaKhuji Member"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {person.unreadCount > 0 && !active ? (
                      <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#1D61E7] text-white text-[10px] font-extrabold flex items-center justify-center shadow-2xs">
                        {person.unreadCount}
                      </span>
                    ) : (
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-lg ${
                          active ? "bg-white/20 text-white" : "bg-blue-50 text-[#1D61E7]"
                        }`}
                      >
                        Chat
                      </span>
                    )}

                    <div className="relative" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenuFor((prev) => (prev === person.name ? null : person.name))
                        }
                        className={`p-1.5 rounded-full cursor-pointer transition-colors ${
                          active
                            ? "hover:bg-white/20 text-white"
                            : "hover:bg-slate-200/80 text-slate-500"
                        }`}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      <AnimatePresence>
                        {openMenuFor === person.name && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.92, y: -4 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.92, y: -4 }}
                            transition={{ duration: 0.14 }}
                            className="absolute right-0 mt-1 w-36 bg-white rounded-xl shadow-xl border border-slate-200 p-1 z-50"
                          >
                            <button
                              type="button"
                              onClick={() => handleDeleteConversation(person.name)}
                              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-extrabold text-red-600 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete Chat
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
      <div
        className={`${
          !selectedPartner ? "hidden lg:flex" : "flex"
        } lg:col-span-8 flex-col h-full bg-[#F8FAFC]`}
      >
        {!selectedPartner ? (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#1D61E7] flex items-center justify-center">
              <MessageSquare className="w-7 h-7" />
            </div>
            <h3 className="font-extrabold text-base text-slate-900">Your BashaKhuji Inbox</h3>
            <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
              Select any property owner or member from the left list to chat, send photos, or make a call.
            </p>
          </div>
        ) : (
          <>
            <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200/80 flex items-center justify-between gap-2 bg-white">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setSelectedPartner("")}
                  className="lg:hidden p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 text-slate-800" />
                </button>
                <div className="relative shrink-0">
                  <div className="w-10 h-10 rounded-full bg-[#1D61E7] text-white font-extrabold text-xs flex items-center justify-center">
                    {selectedPartner.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-extrabold text-sm text-slate-900 truncate">
                    {selectedPartner}
                  </h4>
                  <p className="text-[11px] text-emerald-600 font-semibold">Active Now</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenUserProfile(selectedPartner, partnerInfo.phone)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 flex items-center gap-1.5 cursor-pointer pro-lift"
                >
                  <User className="w-3.5 h-3.5 text-[#1D61E7]" /> Profile
                </button>
                <button
                  type="button"
                  onClick={() => (callState === "idle" ? startAudioCall() : endOrRejectCall())}
                  className={`p-2 rounded-xl cursor-pointer pro-lift ${
                    callState !== "idle"
                      ? "bg-red-500 text-white"
                      : "bg-blue-50 text-[#1D61E7] hover:bg-blue-100"
                  }`}
                >
                  {callState !== "idle" ? (
                    <PhoneOff className="w-4 h-4" />
                  ) : (
                    <Phone className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {partnerInfo.property && (
              <div className="px-4 sm:px-6 py-2 bg-blue-50/80 border-b border-blue-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={partnerInfo.property.image}
                    alt="Listing"
                    className="w-8 h-8 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-slate-900 truncate">
                      {partnerInfo.property.title}
                    </p>
                    <p className="text-[10px] font-extrabold text-[#1D61E7]">
                      ৳{partnerInfo.property.price} {partnerInfo.property.period}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onViewListing(partnerInfo.property!)}
                  className="text-[11px] font-bold text-[#1D61E7] flex items-center gap-1 shrink-0 cursor-pointer hover:underline"
                >
                  View Post <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            )}

            {callState === "calling" && (
              <div className="bg-blue-600 text-white px-4 py-2 text-xs font-bold flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <PhoneCall className="w-4 h-4 animate-bounce" /> Ringing {callPeerName}...
                </span>
                <button
                  type="button"
                  onClick={endOrRejectCall}
                  className="px-2.5 py-0.5 rounded-full bg-red-500 text-white text-[11px] font-extrabold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}

            {callState === "connected" && (
              <div className="bg-emerald-600 text-white px-4 py-2 text-xs font-bold flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <PhoneCall className="w-4 h-4 animate-pulse" /> Live Audio Call with{" "}
                  {callPeerName}...
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={toggleMute}
                    className="p-1 rounded-lg bg-white/20 hover:bg-white/30 cursor-pointer"
                    title={isMuted ? "Unmute" : "Mute"}
                  >
                    {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  </button>
                  <span>
                    {Math.floor(callSeconds / 60)}:
                    {String(callSeconds % 60).padStart(2, "0")}
                  </span>
                </div>
              </div>
            )}
            <div className="flex-1 p-4 sm:p-6 space-y-3 overflow-y-auto">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-10 space-y-1">
                  <p className="text-xs font-bold text-slate-600">
                    Say Assalamu Alaikum / Hello to {selectedPartner}!
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Discuss rent, visit timing, or ask for more room photos.
                  </p>
                </div>
              ) : (
                (() => {
                  const lastSeenIndex = messages.reduce(
                    (acc, msg, idx) => (msg.from === "me" && msg.isRead ? idx : acc),
                    -1
                  );
                  const partnerObj = registeredUsers.find((u) => u.user_name === selectedPartner);
                  const partnerAv =
                    partnerObj?.avatar_url ||
                    partnerObj?.avatar_img ||
                    (typeof window !== "undefined"
                      ? localStorage.getItem(`bk_avatar_${selectedPartner}`)
                      : "") ||
                    "";

                  return messages.map((m, idx) => {
                    const isImage =
                      m.type === "photos" ||
                      m.text.startsWith("data:image") ||
                      m.text.startsWith("http");

                    return (
                      <div key={m.id} className="space-y-1">
                        <div
                          className={`group flex items-center gap-1.5 ${
                            m.from === "me" ? "justify-end" : "justify-start"
                          }`}
                        >
                          {m.from === "me" && (
                            <button
                              type="button"
                              onClick={() => handleDeleteSingleMessage(m.id)}
                              title="Delete message"
                              className="opacity-0 group-hover:opacity-100 p-1 rounded-full hover:bg-red-50 text-slate-400 hover:text-red-500 transition-opacity cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <div
                            className={`max-w-[76%] sm:max-w-[65%] rounded-2xl text-xs shadow-2xs overflow-hidden ${
                              isImage
                                ? "p-1.5 bg-white border border-slate-200"
                                : m.from === "me"
                                ? "px-4 py-2.5 bg-[#1D61E7] text-white rounded-br-sm"
                                : "px-4 py-2.5 bg-white text-slate-900 border border-slate-200 rounded-bl-sm"
                            }`}
                          >
                            {isImage ? (
                              <img
                                src={m.text}
                                alt="Sent attachment"
                                className="max-h-60 w-auto rounded-xl object-cover block"
                              />
                            ) : (
                              <p className="leading-relaxed flex items-center gap-1.5">
                                {m.type === "pdf" && <FileText className="w-3.5 h-3.5 shrink-0" />}
                                {m.text}
                              </p>
                            )}
                            <div
                              className={`text-[10px] flex items-center justify-end gap-1 mt-1 px-1 ${
                                isImage
                                  ? "text-slate-400"
                                  : m.from === "me"
                                  ? "text-blue-100"
                                  : "text-slate-400"
                              }`}
                            >
                              <span>{m.time}</span>
                              {m.from === "me" &&
                                (m.isRead ? (
                                  <CheckCheck className="w-3.5 h-3.5 text-emerald-300" />
                                ) : m.isSynced ? (
                                  <CheckCheck className="w-3 h-3 opacity-85" />
                                ) : (
                                  <Check className="w-3 h-3 opacity-80" />
                                ))}
                            </div>
                          </div>
                        </div>

                        {m.from === "me" && idx === lastSeenIndex && (
                          <div className="flex items-center justify-end gap-1 pr-1">
                            <span className="text-[9px] font-semibold text-slate-400">Seen</span>
                            <div className="w-4 h-4 rounded-full bg-[#1D61E7] text-white text-[8px] font-extrabold flex items-center justify-center overflow-hidden ring-1 ring-white shadow-2xs">
                              {partnerAv ? (
                                <img
                                  src={partnerAv}
                                  alt={selectedPartner}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                selectedPartner.slice(0, 1).toUpperCase()
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  });
                })()
              )}
              <div ref={chatEndRef} />
            </div>

            <form
              onSubmit={handleSendText}
              className="p-2.5 sm:p-4 bg-white border-t border-slate-200/80 flex items-center gap-1.5 sm:gap-2 w-full"
            >
              <label
                title="Send Photo"
                className="p-2 sm:p-2.5 rounded-xl bg-slate-100 hover:bg-blue-50 text-[#1D61E7] cursor-pointer transition-colors shrink-0"
              >
                <ImagePlus className="w-4 h-4" />
                <input type="file" accept="image/*" onChange={handleFileAttach} className="hidden" />
              </label>

              <button
                type="button"
                onClick={toggleVoice}
                title="Voice Note"
                className={`p-2 sm:p-2.5 rounded-xl cursor-pointer shrink-0 ${
                  recording
                    ? "bg-red-100 text-red-600 animate-pulse"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                }`}
              >
                <Mic className="w-4 h-4" />
              </button>

              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={`Message ${selectedPartner}...`}
                className="min-w-0 flex-1 bg-[#F1F5F9] rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm outline-none focus:bg-white border border-transparent focus:border-[#1D61E7]"
              />

              <motion.button
                whileTap={{ scale: 0.94 }}
                type="submit"
                className="px-3 sm:px-5 py-2 sm:py-2.5 bg-[#1D61E7] hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </motion.button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
