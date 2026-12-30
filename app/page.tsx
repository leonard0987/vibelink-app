"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function AuthPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [lang, setLang] = useState<"sw" | "en">("sw");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { username },
          },
        });
        if (error) throw error;
        setMessage(
          lang === "sw"
            ? "Akaunti imetengenezwa! Angalia email yako kuthibitisha."
            : "Account created! Check your email to verify."
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        window.location.href = "/home"; // Hakikisha hii ni njia sahihi ya ukurasa wako mkuu
      }
    } catch (err: any) {
      if (err.message?.includes("already registered")) {
        setMessage(
          lang === "sw"
            ? "Email hii tayari imeshasajiliwa. Bonyeza 'Tayari una akaunti? Ingia' hapo chini."
            : "This email is already registered. Click 'Already have an account? Login' below."
        );
      } else {
        setMessage(err.message || "Kuna tatizo limetokea.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b1120] flex items-center justify-center p-4 text-white">
      <div className="w-full max-w-md bg-[#0f172a] border border-slate-800 rounded-2xl p-6 shadow-xl relative">
        {/* Kitufe cha Lugha */}
        <div className="flex justify-end mb-4">
          <button
            type="button"
            onClick={() => setLang(lang === "sw" ? "en" : "sw")}
            className="flex items-center gap-2 bg-slate-800/80 hover:bg-slate-700 text-xs px-3 py-1.5 rounded-full border border-slate-700 transition"
          >
            <span>🌐</span>
            <span>{lang === "sw" ? "English" : "Kiswahili"}</span>
          </button>
        </div>

        {/* Kichwa cha Habari */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-[#10b981] mb-2">VibeLink</h1>
          <p className="text-slate-300 text-sm">
            {isSignUp
              ? lang === "sw"
                ? "Fungua akaunti mpya"
                : "Create a new account"
              : lang === "sw"
              ? "Ingia kwenye akaunti yako"
              : "Sign in to your account"}
          </p>
          <p className="text-amber-400 text-xs mt-1 flex items-center justify-center gap-1">
            <span>🔒</span>
            <span>Protected Account (Email Verification)</span>
          </p>
        </div>

        {/* Fomu ya Kuingia / Kujisajili */}
        <form onSubmit={handleAuth} className="space-y-4">
          {/* Kisanduku cha Username (inaonekana wakati wa kujisajili tu) */}
          {isSignUp && (
            <div>
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full bg-[#1e293b]/50 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#10b981]"
              />
            </div>
          )}

          {/* Kisanduku cha Email */}
          <div>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-[#1e293b]/50 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#10b981]"
            />
          </div>

          {/* Kisanduku cha Password */}
          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-[#1e293b]/50 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#10b981]"
            />
          </div>

          {message && (
            <p className="text-xs text-center text-emerald-400 bg-emerald-950/50 p-2 rounded-lg">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#10b981] hover:bg-[#059669] text-slate-950 font-semibold py-3 rounded-xl transition disabled:opacity-50"
          >
            {loading
              ? lang === "sw"
                ? "Inasubiri..."
                : "Loading..."
              : isSignUp
              ? lang === "sw"
                ? "Jisajili (Sign Up)"
                : "Sign Up"
              : lang === "sw"
              ? "Ingia (Login)"
              : "Login"}
          </button>
        </form>

        {/* Badili kati ya Login na Jisajili */}
        <div className="text-center mt-5">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setMessage("");
            }}
            className="text-sm text-[#10b981] hover:underline font-medium"
          >
            {isSignUp
              ? lang === "sw"
                ? "Tayari una akaunti? Ingia"
                : "Already have an account? Login"
              : lang === "sw"
              ? "Huna akaunti? Jisajili"
              : "Don't have an account? Sign Up"}
          </button>
        </div>
      </div>
    </div>
  );
}
