"use client";

import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function VibeLinkApp() {
  const [user, setUser] = useState<any>(null);
  const [loadingSession, setLoadingSession] = useState(true);

  const [isSignUp, setIsSignUp] = useState(false);
  const [lang, setLang] = useState<"sw" | "en">("sw");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [activeTab, setActiveTab] = useState<"home" | "vibe" | "chats">("home");
  const [posts, setPosts] = useState<any[]>([]);
  const [newCaption, setNewCaption] = useState("");
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);

  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getSession();
      setUser(data.session?.user ?? null);
      setLoadingSession(false);
    };
    checkUser();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (user) {
      fetchPosts();
    }
  }, [user]);

  const fetchPosts = async () => {
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) {
      setPosts(data);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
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
      setAuthLoading(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCaption && !mediaFile) return;
    setUploading(true);

    try {
      let mediaUrl = "";
      let mediaType = "image";

      if (mediaFile) {
        const fileExt = mediaFile.name.split(".").pop();
        const fileName = `${Date.now()}.${fileExt}`;
        mediaType = mediaFile.type.startsWith("video") ? "video" : "image";

        const { error: uploadError } = await supabase.storage
          .from("media")
          .upload(fileName, mediaFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("media")
          .getPublicUrl(fileName);
        mediaUrl = urlData.publicUrl;
      }

      const displayUsername =
        user?.user_metadata?.username || user?.email?.split("@")[0] || "User";

      const { error: insertError } = await supabase.from("posts").insert([
        {
          username: displayUsername,
          caption: newCaption,
          media_url: mediaUrl,
          media_type: mediaType,
          likes: 0,
        },
      ]);

      if (insertError) throw insertError;

      setNewCaption("");
      setMediaFile(null);
      setShowUploadModal(false);
      fetchPosts();
    } catch (err: any) {
      alert(err.message || "Imeshindwa kupakia posti.");
    } finally {
      setUploading(false);
    }
  };
  if (loadingSession) {
    return (
      <div className="min-h-screen bg-[#0b1120] flex items-center justify-center text-[#10b981] font-bold">
        VibeLink...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0b1120] flex items-center justify-center p-4 text-white">
        <div className="w-full max-w-md bg-[#0f172a] border border-slate-800 rounded-2xl p-6 shadow-xl">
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

          <form onSubmit={handleAuth} className="space-y-4">
            {isSignUp && (
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full bg-[#1e293b]/50 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#10b981]"
              />
            )}

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-[#1e293b]/50 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#10b981]"
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-[#1e293b]/50 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#10b981]"
            />

            {message && (
              <p className="text-xs text-center text-emerald-400 bg-emerald-950/50 p-2 rounded-lg">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full bg-[#10b981] hover:bg-[#059669] text-slate-950 font-semibold py-3 rounded-xl transition disabled:opacity-50"
            >
              {authLoading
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

  return (
    <div className="min-h-screen bg-[#0b1120] text-white flex flex-col pb-16">
      <header className="sticky top-0 z-20 bg-[#0f172a]/90 backdrop-blur border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <h1 className="text-xl font-bold text-[#10b981]">VibeLink</h1>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowUploadModal(true)}
            className="bg-[#10b981] text-slate-950 font-bold w-8 h-8 rounded-full flex items-center justify-center text-lg"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => supabase.auth.signOut()}
            className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg text-slate-300"
          >
            Toka
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-md w-full mx-auto p-4 space-y-4">
        {activeTab === "home" && (
          <>
            {posts.length === 0 ? (
              <p className="text-center text-slate-400 text-sm mt-10">
                Hakuna posti bado. Bonyeza <b>+</b> juu kupakia picha au video!
              </p>
            ) : (
              posts.map((post) => (
                <div
                  key={post.id}
                  className="bg-[#0f172a] border border-slate-800 rounded-2xl overflow-hidden"
                >
                  <div className="p-3 text-sm font-semibold text-[#10b981]">
                    @{post.username}
                  </div>
                  {post.media_url && (
                    <div className="bg-black">
                      {post.media_type === "video" ? (
                        <video
                          src={post.media_url}
                          controls
                          className="w-full max-h-96 object-contain"
                        />
                      ) : (
                        <img
                          src={post.media_url}
                          alt="Post"
                          className="w-full max-h-96 object-cover"
                        />
                      )}
                    </div>
                  )}
                  {post.caption && (
                    <p className="p-3 text-sm text-slate-200">{post.caption}</p>
                  )}
                </div>
              ))
            )}
          </>
        )}

        {activeTab === "vibe" && (
          <div className="text-center text-slate-400 text-sm mt-10">
            <h2 className="text-lg font-bold text-white mb-2">Vibe Videos</h2>
            <p>Video fupi zitaonekana hapa pindi zitakapopakiwa.</p>
          </div>
        )}

        {activeTab === "chats" && (
          <div className="text-center text-slate-400 text-sm mt-10">
            <h2 className="text-lg font-bold text-white mb-2">VibeLink Chats</h2>
            <p>Sehemu ya mawasiliano na marafiki.</p>
          </div>
        )}
      </main>

      {showUploadModal && (
        <div className="fixed inset-0 z-30 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePost}
            className="w-full max-w-md bg-[#0f172a] border border-slate-800 rounded-2xl p-5 space-y-4"
          >
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-lg text-[#10b981]">Weka Posti Mpya</h2>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <textarea
              placeholder="Andika ujumbe wako hapa..."
              value={newCaption}
              onChange={(e) => setNewCaption(e.target.value)}
              rows={3}
              className="w-full bg-[#1e293b] border border-slate-700 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-[#10b981]"
            />
            <input
              type="file"
              accept="image/*,video/*"
              onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
              className="text-xs text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#10b981] file:text-slate-950"
            />
            <button
              type="submit"
              disabled={uploading}
              className="w-full bg-[#10b981] text-slate-950 font-semibold py-2.5 rounded-xl"
            >
              {uploading ? "Inapakia..." : "Posti Sasa"}
            </button>
          </form>
        </div>
      )}

      <nav className="fixed bottom-0 inset-x-0 z-20 bg-[#0f172a] border-t border-slate-800 flex justify-around py-2.5">
        <button
          type="button"
          onClick={() => setActiveTab("home")}
          className={`flex flex-col items-center text-xs ${
            activeTab === "home" ? "text-[#10b981] font-bold" : "text-slate-400"
          }`}
        >
          <span>🏠</span>
          <span>Home</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("vibe")}
          className={`flex flex-col items-center text-xs ${
            activeTab === "vibe" ? "text-[#10b981] font-bold" : "text-slate-400"
          }`}
        >
          <span>🎬</span>
          <span>Vibe</span>
        </button>
        <button
          type="button"
      <nav className="fixed bottom-0 inset-x-0 z-20 bg-[#0f172a] border-t border-slate-800 flex justify-around py-2.5">
        <button
          type="button"
          onClick={() => setActiveTab("home")}
          className={`flex flex-col items-center text-xs ${
            activeTab === "home" ? "text-[#10b981] font-bold" : "text-slate-400"
          }`}
        >
          <span>🏠</span>
          <span>Home</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("vibe")}
          className={`flex flex-col items-center text-xs ${
            activeTab === "vibe" ? "text-[#10b981] font-bold" : "text-slate-400"
          }`}
        >
          <span>🎬</span>
          <span>Vibe</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("chats")}
          className={`flex flex-col items-center text-xs ${
            activeTab === "chats" ? "text-[#10b981] font-bold" : "text-slate-400"
          }`}
        >
          <span>💬</span>
          <span>Chats</span>
        </button>
      </nav>
    </div>
  );
}
