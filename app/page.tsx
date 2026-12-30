"use client";
import React, { useState, useEffect, useRef } from "react";
import { supabase } from "./supabase";
import StudioModal from "./StudioModal";
import ShareModal from "./ShareModal";

const isVideoPost = (p: any) => {
  if (p.media_type === "video") return true;
  const u = (p.media_url || "").toLowerCase();
  return /\.(mp4|mov|webm|mkv|avi|3gp|m4v)(\?|$)/.test(u);
};

function AutoPlayImageCard({
  p,
  m,
  muted,
  onToggleMute,
  getEff,
  renderTpl,
  handleLike,
  setSharePost,
  currentUser,
  handleDelete,
}: any) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const el = cardRef.current;
    const aud = audioRef.current;
    if (!el || !aud || !m.songUrl) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          aud.muted = muted;
          aud.play().catch(() => {});
        } else {
          aud.pause();
        }
      },
      { threshold: 0.65 }
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      aud.pause();
    };
  }, [m.songUrl, muted]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = muted;
  }, [muted]);

  return (
    <div ref={cardRef} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="p-3 flex justify-between items-center gap-2">
        <span className="text-xs font-bold text-emerald-400">{p.author}</span>
        <div className="flex items-center gap-2">
          {m.songName && <span className="text-[10px] text-slate-400 truncate max-w-[130px]">🎵 {m.songName}</span>}
          {p.author === currentUser && (
            <button
              onClick={() => handleDelete(p.id)}
              className="bg-rose-950 hover:bg-rose-800 text-rose-300 px-2 py-0.5 rounded text-[11px] font-bold"
              title="Futa Posti"
            >
              🗑️ Futa
            </button>
          )}
        </div>
      </div>
      <div className="relative bg-black">
        {renderTpl(m.template)}
        <img src={p.media_url} alt="" className={`w-full max-h-80 object-cover ${getEff(m.effect)}`} />
        {m.songUrl && (
          <>
            <audio ref={audioRef} src={m.songUrl} loop playsInline />
            <button
              onClick={onToggleMute}
              className="absolute top-3 left-3 bg-black/75 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm z-20"
            >
              {muted ? "🔇" : "🔊"}
            </button>
          </>
        )}
        <div className="absolute left-2.5 bottom-4 flex flex-col items-center gap-3 bg-black/55 p-2 rounded-2xl z-10">
          <button onClick={() => handleLike(p)} className="flex flex-col items-center">
            <span className={`text-lg ${p.liked ? "text-rose-500" : "text-white"}`}>♥</span>
            <span className="text-[10px]">{p.likes}</span>
          </button>
          <button onClick={() => alert("Comments: 0")} className="flex flex-col items-center">
            <span className="text-lg">💬</span>
            <span className="text-[10px]">0</span>
          </button>
          <button onClick={() => alert("Saved!")} className="flex flex-col items-center">
            <span className="text-lg">🔖</span>
            <span className="text-[9px]">Save</span>
          </button>
          <button onClick={() => setSharePost(p)} className="flex flex-col items-center">
            <span className="text-lg">↪️</span>
            <span className="text-[9px]">Share</span>
          </button>
        </div>
      </div>
      <div className="p-3 text-xs">{m.text}</div>
    </div>
  );
}

function AutoPlayVideoCard({
  p,
  m,
  muted,
  onToggleMute,
  getEff,
  renderTpl,
  handleLike,
  setSharePost,
  currentUser,
  handleDelete,
}: any) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    const vid = videoRef.current;
    const aud = audioRef.current;
    if (!el || !vid) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          vid.muted = m.songUrl ? true : muted;
          vid.play().catch(() => {});
          if (aud && m.songUrl) {
            aud.muted = muted;
            aud.play().catch(() => {});
          }
        } else {
          vid.pause();
          if (aud) aud.pause();
        }
      },
      { threshold: 0.7 }
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      vid.pause();
      if (aud) aud.pause();
    };
  }, [m.songUrl, muted]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = m.songUrl ? true : muted;
    if (audioRef.current) audioRef.current.muted = muted;
  }, [muted, m.songUrl]);

  return (
    <div ref={wrapRef} className="h-full w-full snap-start bg-black relative">
      {renderTpl(m.template)}
      <video
        ref={videoRef}
        src={p.media_url}
        loop
        playsInline
        onClick={onToggleMute}
        className={`w-full h-full object-contain cursor-pointer ${getEff(m.effect)}`}
      />
      {m.songUrl && <audio ref={audioRef} src={p.media_url} loop playsInline />}
      <div className="absolute top-3 left-3 right-3 flex justify-between items-center z-20">
        <button
          onClick={onToggleMute}
          className="bg-black/75 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm"
        >
          {muted ? "🔇" : "🔊"}
        </button>
        {p.author === currentUser && (
          <button
            onClick={() => handleDelete(p.id)}
            className="bg-rose-600/90 hover:bg-rose-500 text-white px-2.5 py-1 rounded-full text-[11px] font-bold"
          >
            🗑️ Futa
          </button>
        )}
      </div>
      <div className="absolute left-3 bottom-16 flex flex-col items-center gap-3 z-10">
        <button onClick={() => handleLike(p)} className="flex flex-col items-center">
          <span className={`text-xl ${p.liked ? "text-rose-500" : "text-white"}`}>♥</span>
          <span className="text-[10px]">{p.likes}</span>
        </button>
        <button onClick={() => alert("Comments: 0")} className="flex flex-col items-center">
          <span className="text-xl">💬</span>
          <span className="text-[10px]">0</span>
        </button>
        <button onClick={() => alert("Saved!")} className="flex flex-col items-center">
          <span className="text-xl">🔖</span>
          <span className="text-[9px]">Save</span>
        </button>
        <button onClick={() => setSharePost(p)} className="flex flex-col items-center">
          <span className="text-xl">↪️</span>
          <span className="text-[9px]">Share</span>
        </button>
      </div>
      <div className="absolute bottom-3 left-14 right-3 bg-black/60 p-2 rounded-lg text-xs">
        <p className="font-bold text-emerald-400">{p.author}</p>
        <p>{m.text}</p>
        {m.songName && <p className="text-[10px] text-emerald-300 mt-0.5">🎵 {m.songName}</p>}
      </div>
    </div>
  );
}
export default function VibeLinkApp() {
  const [lang, setLang] = useState<"sw" | "en">("sw");
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>("");
  const [authChecked, setAuthChecked] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [usernameInput, setUsernameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [loadingAuth, setLoadingAuth] = useState(false);

  const [profilePic, setProfilePic] = useState("");
  const [bio, setBio] = useState("");
  const [isPrivate, setIsPrivate] = useState(true);
  const [notifications, setNotifications] = useState(true);

  const [tab, setTab] = useState<"home" | "vibe" | "chats">("home");
  const [drawer, setDrawer] = useState<"none" | "explore" | "create" | "profile">("none");
  const [posts, setPosts] = useState<any[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<string[]>([]);
  const [newContactInput, setNewContactInput] = useState("");
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<any[]>([]);
  const [text, setText] = useState("");
  const [sharePost, setSharePost] = useState<any | null>(null);
  const [globalMuted, setGlobalMuted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("vibelink_session");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.username) {
          setCurrentUser(parsed.username);
          setUserEmail(parsed.email || "");
          setBio(parsed.bio || "");
        }
      } catch {}
    }
    setAuthChecked(true);
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    const load = async () => {
      const { data: u } = await supabase.from("vibelink_users").select("username");
      if (u) setRegisteredUsers((p) => [...new Set([...p, ...u.map((x) => x.username)])]);
      const { data: m } = await supabase.from("vibelink_messages").select("*").order("id", { ascending: true });
      if (m) setMsgs(m);
      const { data: po } = await supabase.from("vibelink_posts").select("*").order("id", { ascending: false });
      if (po) setPosts(po);
    };
    load();
    const ch = supabase.channel("vl_rt")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "vibelink_messages" }, (pl) => setMsgs((p) => (p.some((x) => x.id === pl.new.id) ? p : [...p, pl.new])))
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "vibelink_posts" }, (pl) => setPosts((p) => (p.some((x) => x.id === pl.new.id) ? p : [pl.new, ...p])))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [currentUser]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = usernameInput.trim().replace(/^@/, "");
    const cleanEmail = emailInput.trim().toLowerCase();
    if (!clean || passwordInput.length < 4) {
      setAuthError("Weka username na password (herufi 4+).");
      return;
    }
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setAuthError("Weka barua pepe (Email) sahihi kulinda akaunti yako.");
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

      const { error } = await supabase
        .from("vibelink_users")
        .insert([{ username: formatted, email: cleanEmail, password: passwordInput }]);
      if (error) { setAuthError(error.message); setLoadingAuth(false); return; }
      setUserEmail(cleanEmail);
    } else {
      const { data: row } = await supabase
        .from("vibelink_users")
        .select("*")
        .eq("username", formatted)
        .eq("password", passwordInput)
        .single();
      if (!row) { setAuthError("Username au password si sahihi."); setLoadingAuth(false); return; }
      if (row.email && row.email !== cleanEmail) {
        setAuthError("Email haiendani na akaunti hii.");
        setLoadingAuth(false);
        return;
      }
      if (!row.email) {
        await supabase.from("vibelink_users").update({ email: cleanEmail }).eq("username", formatted);
      }
      loadedBio = row.bio || "";
      setUserEmail(row.email || cleanEmail);
      setBio(loadedBio);
    }

    localStorage.setItem(
      "vibelink_session",
      JSON.stringify({ username: formatted, email: cleanEmail, bio: loadedBio })
    );
    setLoadingAuth(false);
    setCurrentUser(formatted);
    setUsernameInput("");
    setEmailInput("");
    setPasswordInput("");
  };

  if (!authChecked) {
    return <div className="min-h-screen bg-[#0b1120] text-emerald-400 flex items-center justify-center text-sm font-bold">VibeLink...</div>;
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#0b1120] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-[#0f172a] border border-slate-800 rounded-2xl p-6 space-y-5 shadow-2xl">
          <div className="flex justify-end">
            <button onClick={() => setLang(lang === "sw" ? "en" : "sw")} className="text-[11px] bg-slate-800 px-2.5 py-1 rounded-full text-emerald-400">
              🌐 {lang === "sw" ? "English" : "Kiswahili"}
            </button>
          </div>
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-extrabold text-emerald-400">VibeLink</h1>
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
  const getRoomId = (a: string, b: string) => (b === "community" ? "community" : [a, b].sort().join("__"));
  const getEff = (e: string) => e === "bw" ? "grayscale" : e === "vintage" ? "sepia contrast-125" : e === "neon" ? "saturate-200 contrast-125" : e === "warm" ? "sepia-[.35] saturate-150" : "";
  const parseMeta = (raw: string) => { const p = raw.split("|||"); return { text: p[0] || "", effect: p[1] || "none", template: p[2] || "none", songName: p[3] || "", songUrl: p[4] || "" }; };

  const handleLike = async (post: any) => {
    const nl = post.liked ? Math.max(0, post.likes - 1) : post.likes + 1;
    setPosts(posts.map((x) => (x.id === post.id ? { ...x, liked: !x.liked, likes: nl } : x)));
    await supabase.from("vibelink_posts").update({ likes: nl }).eq("id", post.id);
  };

  const handleDelete = async (postId: number) => {
    if (!confirm("Una uhakika unataka kufuta posti hii?")) return;
    setPosts((prev) => prev.filter((x) => x.id !== postId));
    await supabase.from("vibelink_posts").delete().eq("id", postId);
  };

  const sendMsg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !activeChat) return;
    const room = getRoomId(currentUser, activeChat);
    const tVal = text.trim();
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setText("");
    await supabase.from("vibelink_messages").insert([{ room, sender: currentUser, text: tVal, time }]);
  };

  const renderTpl = (tpl: string) => {
    if (tpl === "trending") return <div className="absolute top-12 right-3 bg-rose-600 text-white text-[10px] font-black px-2.5 py-1 rounded-full z-20">🔥 TRENDING</div>;
    if (tpl === "promo") return <div className="absolute top-0 inset-x-0 bg-emerald-500 text-slate-950 text-[11px] font-black py-1 text-center z-20">📢 TANGAZO MAALUM</div>;
    if (tpl === "frame") return <div className="absolute inset-2 border-2 border-emerald-400 rounded-xl pointer-events-none z-20" />;
    return null;
  };

  const imagePosts = posts.filter((p) => !isVideoPost(p));
  const roomMessages = msgs.filter((m) => m.room === (activeChat ? getRoomId(currentUser, activeChat) : ""));

  return (
    <div className="min-h-screen bg-[#0b1120] text-white flex justify-center">
      <div className="w-full max-w-md bg-[#0f172a] border-x border-slate-800 flex flex-col h-screen relative overflow-hidden">
        <header className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <h1 className="text-xl font-extrabold text-emerald-400">VibeLink</h1>
          <div className="flex items-center gap-2">
            <span className="bg-emerald-500 text-slate-950 font-bold text-xs px-3 py-1 rounded-full capitalize">{tab}</span>
            <button onClick={() => setDrawer(drawer === "profile" ? "none" : "profile")} className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs">⚙️</button>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden relative">
          <aside className="w-12 bg-[#0b1120] border-r border-slate-800 flex flex-col items-center py-4 gap-5 shrink-0">
            <button onClick={() => setDrawer(drawer === "profile" ? "none" : "profile")} className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500 text-emerald-400 font-bold text-xs overflow-hidden flex items-center justify-center">
              {profilePic ? <img src={profilePic} alt="" className="w-full h-full object-cover" /> : currentUser[1]?.toUpperCase()}
            </button>
            <button onClick={() => setDrawer(drawer === "explore" ? "none" : "explore")} className="text-sm">🔍</button>
            <button onClick={() => setDrawer("create")} className="w-8 h-8 rounded-xl bg-emerald-500 text-slate-950 font-black text-lg flex items-center justify-center">+</button>
            <button onClick={() => { setDrawer("none"); setTab("home"); }} className="text-sm">⭕</button>
          </aside>

          <main className="flex-1 overflow-y-auto relative">
            {drawer === "create" && (
              <StudioModal
                currentUser={currentUser}
                onClose={() => setDrawer("none")}
                onPublished={(np) => {
                  setGlobalMuted(false);
                  setPosts((p) => (p.some((x) => x.id === np.id) ? p : [np, ...p]));
                  setTab(isVideoPost(np) ? "vibe" : "home");
                }}
              />
            )}

            {drawer === "profile" && (
              <div className="absolute inset-0 bg-[#0f172a] z-30 p-4 space-y-3 text-xs overflow-y-auto">
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="font-bold text-emerald-400">PROFILE</span>
                  <button onClick={() => setDrawer("none")} className="bg-slate-800 px-2 py-0.5 rounded">✕</button>
                </div>
                <div className="flex flex-col items-center gap-1.5">
                  <div className="w-20 h-20 rounded-full bg-slate-800 border-2 border-emerald-500 overflow-hidden flex items-center justify-center text-2xl font-bold text-emerald-400">
                    {profilePic ? <img src={profilePic} alt="" className="w-full h-full object-cover" /> : currentUser[1]?.toUpperCase()}
                  </div>
                  <label className="cursor-pointer bg-slate-800 px-4 py-1.5 rounded-full text-emerald-400 font-bold">
                    ✏️ Edit
                    <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) setProfilePic(URL.createObjectURL(f)); }} className="hidden" />
                  </label>
                  <p className="font-bold text-sm">{currentUser}</p>
                  {userEmail && <p className="text-[11px] text-emerald-400">🔒 {userEmail}</p>}
                </div>
                <textarea
                  value={bio}
                  onChange={(e) => {
                    const val = e.target.value;
                    setBio(val);
                    supabase.from("vibelink_users").update({ bio: val }).eq("username", currentUser);
                    localStorage.setItem("vibelink_session", JSON.stringify({ username: currentUser, email: userEmail, bio: val }));
                  }}
                  rows={2}
                  placeholder="Status..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2"
                />
                <div className="flex justify-between bg-slate-900 p-2.5 rounded-xl">
                  <span>🌐 Language</span>
                  <button onClick={() => setLang(lang === "sw" ? "en" : "sw")} className="bg-emerald-500 text-slate-950 font-bold px-2.5 py-0.5 rounded">{lang === "sw" ? "Kiswahili" : "English"}</button>
                </div>
                <div className="flex justify-between bg-slate-900 p-2.5 rounded-xl">
                  <span>🔒 Protected Account</span>
                  <input type="checkbox" checked={isPrivate} onChange={(e) => setIsPrivate(e.target.checked)} />
                </div>
                <div className="flex justify-between bg-slate-900 p-2.5 rounded-xl">
                  <span>🔔 Notifications</span>
                  <input type="checkbox" checked={notifications} onChange={(e) => setNotifications(e.target.checked)} />
                </div>
                <button
                  onClick={() => {
                    localStorage.removeItem("vibelink_session");
                    setCurrentUser(null);
                    setUserEmail("");
                    setDrawer("none");
                  }}
                  className="w-full bg-rose-600 py-2 rounded-xl font-bold"
                >
                  Logout
                </button>
              </div>
            )}

            {tab === "home" && (
              <div className="p-3 space-y-4">
                {imagePosts.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-16">Bonyeza + kupakia picha au tangazo.</p>
                ) : (
                  imagePosts.map((p) => (
                    <AutoPlayImageCard
                      key={p.id}
                      p={p}
                      m={parseMeta(p.caption)}
                      muted={globalMuted}
                      onToggleMute={() => setGlobalMuted((x) => !x)}
                      getEff={getEff}
                      renderTpl={renderTpl}
                      handleLike={handleLike}
                      setSharePost={setSharePost}
                      currentUser={currentUser}
                      handleDelete={handleDelete}
                    />
                  ))
                )}
              </div>
            )}

            {tab === "vibe" && (
              <div className="h-full overflow-y-auto snap-y snap-mandatory">
                {posts.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">Bonyeza + kupakia video au tangazo.</div>
                ) : (
                  posts.map((p) =>
                    isVideoPost(p) ? (
                      <AutoPlayVideoCard
                        key={p.id}
                        p={p}
                        m={parseMeta(p.caption)}
                        muted={globalMuted}
                        onToggleMute={() => setGlobalMuted((x) => !x)}
                        getEff={getEff}
                        renderTpl={renderTpl}
                        handleLike={handleLike}
                        setSharePost={setSharePost}
                        currentUser={currentUser}
                        handleDelete={handleDelete}
                      />
                    ) : (
                      <div key={p.id} className="h-full w-full snap-start bg-black flex flex-col justify-center p-2">
                    ) : (
                      <div key={p.id} className="h-full w-full snap-start bg-black flex flex-col justify-center p-2">
                        <AutoPlayImageCard
                          p={p}
                          m={parseMeta(p.caption)}
                          muted={globalMuted}
                          onToggleMute={() => setGlobalMuted((x) => !x)}
                          getEff={getEff}
                          renderTpl={renderTpl}
                          handleLike={handleLike}
                          setSharePost={setSharePost}
                          currentUser={currentUser}
                          handleDelete={handleDelete}
                        />
                      </div>
                    )
                  )
                )}
              </div>
            )}

            {tab === "chats" && (
              <div className="h-full flex flex-col">
                {!activeChat ? (
                  <div className="p-3 space-y-2 overflow-y-auto">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (newContactInput.trim()) {
                          setRegisteredUsers([...new Set([...registeredUsers, newContactInput.trim()])]);
                          setNewContactInput("");
                        }
                      }}
                      className="flex gap-2"
                    >
                      <input type="text" value={newContactInput} onChange={(e) => setNewContactInput(e.target.value)} placeholder="Andika jina au namba..." className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs" />
                      <button type="submit" className="bg-slate-800 text-emerald-400 font-bold px-3 py-2 rounded-xl text-xs">+ Ongeza</button>
                    </form>
                    <button onClick={() => setActiveChat("community")} className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-3 text-left">
                      <span className="text-lg">🌐</span>
                      <div>
                        <p className="text-xs font-bold text-emerald-400">VibeLink Community</p>
                        <p className="text-[10px] text-slate-400">Chati na wote</p>
                      </div>
                    </button>
                    {registeredUsers.map((u, i) => (
                      <button key={i} onClick={() => setActiveChat(u)} className="w-full p-3 bg-slate-900/60 border border-slate-800 rounded-xl flex items-center gap-3 text-left">
                        <span className="w-8 h-8 rounded-full bg-purple-600/30 flex items-center justify-center font-bold text-xs">{u.replace(/^@/, "")[0]?.toUpperCase()}</span>
                        <div>
                          <p className="text-xs font-bold">{u}</p>
                          <p className="text-[10px] text-emerald-400">● Online</p>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="h-full flex flex-col justify-between">
                    <div className="px-3 py-2 border-b border-slate-800 flex items-center gap-2 bg-slate-900">
                      <button onClick={() => setActiveChat(null)} className="text-emerald-400 font-bold">←</button>
                      <span className="text-xs font-bold text-emerald-400">{activeChat}</span>
                    </div>
                    <div className="flex-1 overflow-y-auto p-3 space-y-2">
                      {roomMessages.map((m) => (
                        <div key={m.id} className={`${m.sender === currentUser ? "bg-emerald-600 ml-auto" : "bg-slate-800 mr-auto"} px-3 py-2 rounded-2xl max-w-[85%]`}>
                          <p className="text-[10px] text-emerald-200">{m.sender}</p>
                          <p className="text-xs">{m.text}</p>
                          <p className="text-[9px] text-right text-slate-300 mt-0.5">{m.time}</p>
                        </div>
                      ))}
                    </div>
                    <form onSubmit={sendMsg} className="p-2 border-t border-slate-800 flex gap-2 bg-slate-900">
                      <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Andika ujumbe..." className="flex-1 bg-slate-800 rounded-full px-3.5 py-2 text-xs" />
                      <button type="submit" className="bg-emerald-500 text-slate-950 font-bold px-4 py-2 rounded-full text-xs">Tuma</button>
                    </form>
                  </div>
                )}
              </div>
            )}
          </main>
        </div>

        <nav className="border-t border-slate-800 bg-[#0b1120] py-2.5 flex justify-around text-xs shrink-0">
          <button onClick={() => { setTab("home"); setDrawer("none"); }} className={tab === "home" ? "text-emerald-400 font-bold" : "text-slate-400"}>🏠 Home</button>
          <button onClick={() => { setTab("vibe"); setDrawer("none"); }} className={tab === "vibe" ? "text-emerald-400 font-bold" : "text-slate-400"}>🎬 Vibe</button>
          <button onClick={() => { setTab("chats"); setDrawer("none"); }} className={tab === "chats" ? "text-emerald-400 font-bold" : "text-slate-400"}>💬 Chats</button>
        </nav>

        {sharePost && (
          <ShareModal
            post={sharePost}
            onClose={() => setSharePost(null)}
            onSendToChat={(targetUser: string) => {
              setSharePost(null);
              setTab("chats");
              setActiveChat(targetUser);
            }}
          />
        )}
      </div>
    </div>
  );
}
