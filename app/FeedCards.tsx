"use client";
import React, { useState, useEffect, useRef } from "react";

export const isVideoPost = (p: any) =>
  p.media_type === "video" ||
  /\.(mp4|mov|webm|mkv|avi|3gp|m4v)(\?|$)/.test((p.media_url || "").toLowerCase());

export function AutoPlayImageCard({
  p,
  m,
  muted,
  onToggleMute,
  getEff,
  renderTpl,
  handleLike,
  setSharePost,
  setCommentPost,
  currentUser,
  handleDelete,
}: any) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [followed, setFollowed] = useState(false);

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
    <div ref={cardRef} className="bg-[#0b1120] border border-slate-800/80 rounded-3xl overflow-hidden shadow-2xl">
      {/* Juu: Jina la mtumiaji, Follow na Futa */}
      <div className="px-3.5 py-2.5 flex justify-between items-center bg-slate-900/60">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-xs font-bold text-emerald-400">
            {p.author?.replace(/^@/, "")[0]?.toUpperCase()}
          </div>
          <span className="text-xs font-bold text-white">{p.author}</span>
          {p.author?.toLowerCase() !== currentUser?.toLowerCase() && (

            <button
              onClick={() => setFollowed(!followed)}
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full transition ${
                followed
                  ? "bg-slate-800 text-slate-300 border border-slate-700"
                  : "bg-rose-500 hover:bg-rose-600 text-white"
              }`}
            >
              {followed ? "Following" : "Follow"}
            </button>
          )}
        </div>
       {p.author?.toLowerCase() === currentUser?.toLowerCase() && (

          <button
            onClick={() => handleDelete(p.id)}
            className="bg-rose-950/80 hover:bg-rose-800 text-rose-300 px-2.5 py-1 rounded-full text-[10px] font-bold"
          >
            🗑️ Futa
          </button>
        )}
      </div>

      {/* Kati: Picha + Icons za kisasa kulia */}
      <div className="relative bg-black">
        {renderTpl(m.template)}
        <img src={p.media_url} alt="" className={`w-full max-h-[430px] object-cover ${getEff(m.effect)}`} />
        {m.songUrl && (
          <>
            <audio ref={audioRef} src={m.songUrl} loop playsInline />
            <button
              onClick={onToggleMute}
              className="absolute top-3 left-3 bg-black/60 backdrop-blur-md border border-white/10 text-white w-8 h-8 rounded-full flex items-center justify-center text-xs z-20"
            >
              {muted ? "🔇" : "🔊"}
            </button>
          </>
        )}

        {/* Icons za TikTok kulia */}
        <div className="absolute right-2.5 bottom-4 flex flex-col items-center gap-3 z-10">
          <button onClick={() => handleLike(p)} className="flex flex-col items-center gap-0.5">
            <div className="w-10 h-10 rounded-full bg-black/55 backdrop-blur-md border border-white/10 flex items-center justify-center shadow-lg">
              <span className={`text-lg ${p.liked ? "text-rose-500" : "text-white"}`}>♥</span>
            </div>
            <span className="text-[10px] font-bold drop-shadow">{p.likes}</span>
          </button>

          <button onClick={() => setCommentPost(p)} className="flex flex-col items-center gap-0.5">
            <div className="w-10 h-10 rounded-full bg-black/55 backdrop-blur-md border border-white/10 flex items-center justify-center shadow-lg">
              <span className="text-base">💬</span>
            </div>
            <span className="text-[10px] font-bold drop-shadow">Maoni</span>
          </button>

          <button onClick={() => alert("Saved!")} className="flex flex-col items-center gap-0.5">
            <div className="w-10 h-10 rounded-full bg-black/55 backdrop-blur-md border border-white/10 flex items-center justify-center shadow-lg">
              <span className="text-base">🔖</span>
            </div>
            <span className="text-[9px] font-semibold drop-shadow">Save</span>
          </button>

          <button onClick={() => setSharePost(p)} className="flex flex-col items-center gap-0.5">
            <div className="w-10 h-10 rounded-full bg-black/55 backdrop-blur-md border border-white/10 flex items-center justify-center shadow-lg">
              <span className="text-base">↪️</span>
            </div>
            <span className="text-[9px] font-semibold drop-shadow">Share</span>
          </button>
        </div>

        {/* Maelezo na Wimbo chini */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-3.5 pr-16 pointer-events-none">
          {m.text && <p className="text-xs text-white/95 line-clamp-2 mb-1">{m.text}</p>}
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-300 font-medium">
            <span>🎵</span>
            <span className="truncate">{m.songName || "Original Sound - VibeLink TZ"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AutoPlayVideoCard({
  p,
  m,
  muted,
  onToggleMute,
  getEff,
  renderTpl,
  handleLike,
  setSharePost,
  setCommentPost,
  currentUser,
  handleDelete,
}: any) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [followed, setFollowed] = useState(false);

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
        className={`w-full h-full object-cover cursor-pointer ${getEff(m.effect)}`}
      />
      {m.songUrl && <audio ref={audioRef} src={m.songUrl} loop playsInline />}

      {/* Juu: Sauti na Futa */}
      <div className="absolute top-3 left-3 right-3 flex justify-between items-center z-20">
        <button
          onClick={onToggleMute}
          className="bg-black/55 backdrop-blur-md border border-white/10 text-white w-9 h-9 rounded-full flex items-center justify-center text-sm"
        >
          {muted ? "🔇" : "🔊"}
        </button>
       {p.author?.toLowerCase() === currentUser?.toLowerCase() && (

          <button
            onClick={() => handleDelete(p.id)}
            className="bg-rose-600/90 hover:bg-rose-500 text-white px-3 py-1 rounded-full text-[11px] font-bold shadow"
          >
            🗑️ Futa
          </button>
        )}
      </div>

      {/* Kulia: Icons za kisasa kama TikTok */}
      <div className="absolute right-2.5 bottom-6 flex flex-col items-center gap-3.5 z-20">
        <button onClick={() => handleLike(p)} className="flex flex-col items-center gap-0.5">
          <div className="w-11 h-11 rounded-full bg-black/50 backdrop-blur-md border border-white/15 flex items-center justify-center shadow-lg">
            <span className={`text-xl ${p.liked ? "text-rose-500" : "text-white"}`}>♥</span>
          </div>
          <span className="text-[11px] font-bold drop-shadow">{p.likes}</span>
        </button>

        <button onClick={() => setCommentPost(p)} className="flex flex-col items-center gap-0.5">
          <div className="w-11 h-11 rounded-full bg-black/50 backdrop-blur-md border border-white/15 flex items-center justify-center shadow-lg">
            <span className="text-lg">💬</span>
          </div>
          <span className="text-[11px] font-bold drop-shadow">Maoni</span>
        </button>

        <button onClick={() => alert("Saved!")} className="flex flex-col items-center gap-0.5">
          <div className="w-11 h-11 rounded-full bg-black/50 backdrop-blur-md border border-white/15 flex items-center justify-center shadow-lg">
            <span className="text-lg">🔖</span>
          </div>
          <span className="text-[10px] font-semibold drop-shadow">Save</span>
        </button>

        <button onClick={() => setSharePost(p)} className="flex flex-col items-center gap-0.5">
          <div className="w-11 h-11 rounded-full bg-black/50 backdrop-blur-md border border-white/15 flex items-center justify-center shadow-lg">
            <span className="text-lg">↪️</span>
          </div>
          <span className="text-[10px] font-semibold drop-shadow">Share</span>
        </button>
        {/* Diski ya muziki inayozunguka */}
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-slate-900 via-emerald-900 to-slate-800 border-2 border-white/25 flex items-center justify-center animate-spin mt-1 shadow-lg">
          <span className="text-xs">🎵</span>
        </div>
      </div>

      {/* Chini kushoto: Jina, Follow, Caption na Wimbo */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-4 pr-16 pointer-events-none z-10">
        <div className="flex items-center gap-2 mb-1.5 pointer-events-auto">
          <span className="text-sm font-extrabold text-white drop-shadow">{p.author}</span>
         {p.author?.toLowerCase() !== currentUser?.toLowerCase() && (

            <button
              onClick={() => setFollowed(!followed)}
              className={`text-[11px] font-bold px-3 py-0.5 rounded-full transition ${
                followed
                  ? "bg-white/20 text-white"
                  : "bg-rose-500 hover:bg-rose-600 text-white shadow"
              }`}
            >
              {followed ? "Following" : "Follow"}
            </button>
          )}
        </div>
        {m.text && <p className="text-xs text-white/95 line-clamp-2 mb-1.5 drop-shadow">{m.text}</p>}
        <div className="flex items-center gap-1.5 text-[11px] text-emerald-300 font-semibold">
          <span>🎵</span>
          <span className="truncate">{m.songName || "Original Sound - VibeLink TZ"}</span>
        </div>
      </div>
    </div>
  );
}
