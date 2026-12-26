"use client";
import React from "react";

interface ShareProps {
  text: string;
  url: string;
  onClose: () => void;
}

export default function ShareModal({ text, url, onClose }: ShareProps) {
  const openSocial = (base: string) => {
    window.open(base + encodeURIComponent(text + " " + url), "_blank");
  };

  return (
    <div className="absolute inset-0 bg-black/75 z-50 flex items-end justify-center p-4" onClick={onClose}>
      <div className="w-full bg-[#0f172a] border border-slate-700 rounded-2xl p-4 space-y-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center border-b border-slate-800 pb-2">
          <span className="text-xs font-bold text-emerald-400">Share Posti Kwenye:</span>
          <button onClick={onClose} className="text-xs text-slate-400">✕</button>
        </div>
        <div className="grid grid-cols-4 gap-3 text-center text-[11px]">
          <button onClick={() => openSocial("https://wa.me")} className="flex flex-col items-center gap-1 p-2 bg-emerald-600/20 rounded-xl">
            <span className="text-xl">💬</span><span>WhatsApp</span>
          </button>
          <button onClick={() => openSocial("https://twitter.com")} className="flex flex-col items-center gap-1 p-2 bg-slate-800 rounded-xl">
            <span className="text-xl">𝕏</span><span>X</span>
          </button>
          <button onClick={() => openSocial("https://t.me")} className="flex flex-col items-center gap-1 p-2 bg-sky-600/20 rounded-xl">
            <span className="text-xl">✈️</span><span>Telegram</span>
          </button>
          <button onClick={() => { navigator.clipboard?.writeText(url); alert("Link imenakiliwa!"); onClose(); }} className="flex flex-col items-center gap-1 p-2 bg-purple-600/20 rounded-xl">
            <span className="text-xl">🔗</span><span>Copy Link</span>
          </button>
        </div>
      </div>
    </div>
  );
}
