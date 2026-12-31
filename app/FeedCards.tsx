"use client";
import React, { useEffect, useRef } from "react";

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
            <button onClick={() => handleDelete(p.id)} className="bg-rose-950 hover:bg-rose-800 text-rose-300 px-2 py-0.5 rounded text-[11px] font-bold">
              🗑️ Futa
            </button>
          )}
        </div>
      </div>
      <div className="relative bg-black">
        {renderTpl(m.template)}
        <img src={p.media_url} alt="" className={`w-full max-h-96 object-cover ${getEff(m.effect)}`} />
        {m.songUrl && (
          <>
            <audio ref={audioRef} src={m.songUrl} loop playsInline />
            <button onClick={onToggleMute} className="absolute top-3 left-3 bg-black/75 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm z-20">
              {muted ? "🔇" : "🔊"}
            </button>
          </>
        )}
        <div className="absolute right-2.5 bottom-3 flex flex-col items-center gap-2.5 bg-black/65 backdrop-blur-sm px-2 py-2.5 rounded-2xl z-10 shadow-lg">
          <button onClick={() => handleLike(p)} className="flex flex-col items-center">
            <span className={`text-base ${p.liked ? "text-rose-500" : "text-white"}`}>♥</span>
            <span className="text-[9px] font-semibold">{p.likes}</span>
          </button>
          <button onClick={() => alert("Comments: 0")} className="flex flex-col items-center">
            <span className="text-base">💬</span>
            <span className="text-[9px]">0</span>
          </button>
          <button onClick={() => alert("Saved!")} className="flex flex-col items-center">
            <span className="text-base">🔖</span>
            <span className="text-[8px]">Save</span>
          </button>
          <button onClick={() => setSharePost(p)} className="flex flex-col items-center">
            <span className="text-base">↪️</span>
            <span className="text-[8px]">Share</span>
          </button>
        </div>
      </div>
      {m.text && <div className="p-3 text-xs">{m.text}</div>}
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
  setCommentPost, // <-- ONGEZA HII HAPA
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
      <video ref={videoRef} src={p.media_url} loop playsInline onClick={onToggleMute} className={`w-full h-full object-contain cursor-pointer ${getEff(m.effect)}`} />
      {m.songUrl && <audio ref={audioRef} src={m.songUrl} loop playsInline />}
      <div className="absolute top-3 left-3 right-3 flex justify-between items-center z-20">
        <button onClick={onToggleMute} className="bg-black/75 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">
          {muted ? "🔇" : "🔊"}
        </button>
        {p.author === currentUser && (
          <button onClick={() => handleDelete(p.id)} className="bg-rose-600/90 hover:bg-rose-500 text-white px-2.5 py-1 rounded-full text-[11px] font-bold">
            🗑️ Futa
          </button>
        )}
      </div>
      <div className="absolute right-2.5 bottom-16 flex flex-col items-center gap-2.5 bg-black/65 backdrop-blur-sm px-2 py-2.5 rounded-2xl z-10 shadow-lg">
        <button onClick={() => handleLike(p)} className="flex flex-col items-center">
          <span className={`text-lg ${p.liked ? "text-rose-500" : "text-white"}`}>♥</span>
          <span className="text-[9px] font-semibold">{p.likes}</span>
        </button>
       <button onClick={() => setCommentPost(p)} className="flex flex-col items-center">
  <span className="text-base">💬</span>
  <span className="text-[9px]">Comment</span>
</button>
        <button onClick={() => alert("Saved!")} className="flex flex-col items-center">
          <span className="text-lg">🔖</span>
          <span className="text-[8px]">Save</span>
        </button>
        <button onClick={() => setSharePost(p)} className="flex flex-col items-center">
          <span className="text-lg">↪️</span>
          <span className="text-[8px]">Share</span>
        </button>
      </div>
      <div className="absolute bottom-3 left-3 right-14 bg-black/65 p-2.5 rounded-xl text-xs">
        <p className="font-bold text-emerald-400">{p.author}</p>
        <p>{m.text}</p>
        {m.songName && <p className="text-[10px] text-emerald-300 mt-0.5">🎵 {m.songName}</p>}
      </div>
    </div>
  );
}
