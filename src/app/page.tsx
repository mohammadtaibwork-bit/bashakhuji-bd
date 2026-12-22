"use client";

import React, { useState, useEffect, useCallback } from "react";
import { SplashScreen } from "@/components/SplashScreen";
import { LoginScreen } from "@/components/LoginScreen";
import { MainDashboard } from "@/components/MainDashboard";
import { saveUserProfileMedia, supabase } from "@/components/SupabaseServerless";

export default function HomePage() {
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState<"splash" | "login" | "home">("splash");
  const [userName, setUserName] = useState("Mohammad Taib");
  const [userEmail, setUserEmail] = useState("");
  const [userCategories, setUserCategories] = useState<string[]>(["Rent", "House Find"]);
  const [toastMsg, setToastMsg] = useState("");

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2600);
  }, []);

  const performFullLogout = useCallback(async () => {
    try {
      await supabase.auth.signOut();
    } catch {}
    try {
      localStorage.setItem("bk_session_step", "login");
      localStorage.removeItem("bk_session_name");
      localStorage.removeItem("bk_session_email");
      localStorage.removeItem("bk_session_cats");
      localStorage.removeItem("bk_active_nav");
    } catch {}
    setStep("login");
  }, []);

  const applyGoogleSession = useCallback((session: any) => {
    if (!session?.user) return false;
    const gEmail = session.user.email || "";
    const gName =
      session.user.user_metadata?.full_name ||
      session.user.user_metadata?.name ||
      (gEmail ? gEmail.split("@")[0] : "User");

    const savedCats = localStorage.getItem("bk_session_cats");
    const cats = savedCats ? JSON.parse(savedCats) : ["Rent", "House Find"];

    setUserName(gName);
    setUserEmail(gEmail);
    setUserCategories(cats);

    localStorage.setItem("bk_session_step", "home");
    localStorage.setItem("bk_session_name", gName);
    if (gEmail) localStorage.setItem("bk_session_email", gEmail);
    localStorage.setItem("bk_session_cats", JSON.stringify(cats));

    saveUserProfileMedia(gName, {
      joined_date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    });

    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname);
    }

    setStep("home");
    return true;
  }, []);

  useEffect(() => {
    const initSession = async () => {
      const params = new URLSearchParams(window.location.search);
      if (params.get("logout") === "1") {
        await performFullLogout();
        window.history.replaceState(null, "", "/");
        setReady(true);
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (data?.session && applyGoogleSession(data.session)) {
        setReady(true);
        return;
      }

      const savedStep = localStorage.getItem("bk_session_step") as "splash" | "login" | "home" | null;
      const savedName = localStorage.getItem("bk_session_name");
      const savedEmail = localStorage.getItem("bk_session_email");
      const savedCats = localStorage.getItem("bk_session_cats");

      if (savedStep === "home" && savedName) {
        setUserName(savedName);
        if (savedEmail) setUserEmail(savedEmail);
        if (savedCats) setUserCategories(JSON.parse(savedCats));
        setStep("home");
      } else if (savedStep === "login") {
        setStep("login");
      }
      setReady(true);
    };

    initSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) {
        applyGoogleSession(session);
        setReady(true);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [performFullLogout, applyGoogleSession]);

  if (!ready) return null;

  return (
    <main>
      {step === "splash" && <SplashScreen onGetStarted={() => setStep("login")} />}

      {step === "login" && (
        <LoginScreen
          onBack={() => {
            localStorage.removeItem("bk_session_step");
            setStep("splash");
          }}
          onLoginSuccess={(name, cats, email) => {
            setUserName(name);
            setUserCategories(cats);
            if (email) setUserEmail(email);

            localStorage.setItem("bk_session_step", "home");
            localStorage.setItem("bk_session_name", name);
            if (email) localStorage.setItem("bk_session_email", email);
            localStorage.setItem("bk_session_cats", JSON.stringify(cats));

            saveUserProfileMedia(name, {
              joined_date: new Date().toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              }),
            });

            showToast(`Welcome ${name}! Organic feed tuned to ${cats.length} categories.`);
            setStep("home");
          }}
        />
      )}

      {step === "home" && (
        <MainDashboard
          userName={userName}
          userEmail={userEmail}
          userCategories={userCategories}
          onLogout={performFullLogout}
          showToast={showToast}
        />
      )}

      {toastMsg && (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#1C1E21] text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-lg">
          {toastMsg}
        </div>
      )}
    </main>
  );
}
