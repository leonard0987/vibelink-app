"use client";
import React, { useState } from "react";
import { supabase } from "./supabase";

export default function AuthScreen({ lang, setLang, onLoginSuccess }: any) {
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [usernameInput, setUsernameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [loadingAuth, setLoadingAuth] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = usernameInput.trim().replace(/^@/, "");
    const cleanEmail = emailInput.trim().toLowerCase();
    if (!clean || passwordInput.length < 4) {
      setAuthError("Weka username na password (herufi 4+).");
      return;
    }
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setAuthError("Weka Email sahihi.");
      return;
    }
    const formatted = `@${clean}`;
    setLoadingAuth(true);
    setAuthError("");
    let loadedBio = "";

    if (authMode === "register") {
      const { data: ex } = await supabase.from("vibelink_users").select("username").eq("username", formatted).single();
      if (ex) { setAuthError("Username tayari imeshatumika."); setLoadingAuth(false); return; }
      const { data: exMail } = await supabase.from("vibelink_users").select("email").eq("email", cleanEmail).single();
      if (exMail) { setAuthError("Email hii tayari imeshasajiliwa."); setLoadingAuth(false); return; }
      const { error } = await supabase.from("vibelink_users").insert([{ username: formatted, email: cleanEmail, password: passwordInput }]);
      if (error) { setAuthError(error.message); setLoadingAuth(false); return; }
    } else {
      const { data: row } = await supabase.from("vibelink_users").select("*").eq("username", formatted).eq("password", passwordInput).single();
      if (!row) { setAuthError("Username au password si sahihi."); setLoadingAuth(false); return; }
      if (row.email && row.email !== cleanEmail) { setAuthError("Email haiendani na akaunti hii."); setLoadingAuth(false); return; }
      if (!row.email) await supabase.from("vibelink TZ_users").update({ email: cleanEmail }).eq("username", formatted);
      loadedBio = row.bio || "";
    }

    localStorage.setItem("vibelinkTZ_session", JSON.stringify({ username: formatted, email: cleanEmail, bio: loadedBio }));
    setLoadingAuth(false);
    onLoginSuccess(formatted, cleanEmail, loadedBio);
  };

  return (
    <div className="min-h-screen bg-[#0b1120] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#0f172a] border border-slate-800 rounded-2xl p-6 space-y-5 shadow-2xl">
        <div className="flex justify-end">
          <button onClick={() => setLang(lang === "sw" ? "en" : "sw")} className="text-[11px] bg-slate-800 px-2.5 py-1 rounded-full text-emerald-400">
            🌐 {lang === "sw" ? "English" : "Kiswahili"}
          </button>
        </div>
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-extrabold text-emerald-400">VibeLink TZ</h1>
          <p className="text-xs text-slate-400">{authMode === "login" ? "Ingia kwenye akaunti yako" : "Fungua akaunti mpya"}</p>
         <p className="text-[10px] text-emerald-400/80">🔒 Protected Account (Email Verification)</p>

        </div>
        <form onSubmit={handleAuth} className="space-y-3 text-xs">
          <input type="text" value={usernameInput} onChange={(e) => setUsernameInput(e.target.value)} placeholder="Username" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5" required />
          <input type="email" value={emailInput} onChange={(e) => setEmailInput(e.target.value)} placeholder="Email" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5" required />
          <input type="password" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} placeholder="Password" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5" required />
          {authError && <p className="text-rose-400 text-[11px]">{authError}</p>}
          <button type="submit" disabled={loadingAuth} className="w-full bg-emerald-500 text-slate-950 font-bold py-2.5 rounded-xl">
            {loadingAuth ? "..." : authMode === "login" ? "Ingia (Login)" : "Jisajili Sasa"}
          </button>
        </form>
        <p className="text-center text-xs text-slate-400">
          <button onClick={() => setAuthMode(authMode === "login" ? "register" : "login")} className="text-emerald-400 font-bold">
            {authMode === "login" ? "Huna akaunti? Jisajili" : "Tayari una akaunti? Ingia"}
          </button>
        </p>
      </div>
    </div>
  );
}
