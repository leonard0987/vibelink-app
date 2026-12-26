"use client";
import React, { useState, useRef, useEffect } from "react";
import { supabase } from "./supabase";

interface StudioProps {
  currentUser: string;
  onClose: () => void;
  onPublished: (post: any) => void;
}

export default function StudioModal({ currentUser, onClose, onPublished }: StudioProps) {
  const [tool, setTool] = useState<"none" | "music" | "effect" | "template" | "caption">("caption");
  const [caption, setCaption] = useState("");
  const [song, setSong] = useState({ name: "Original Sound", url: "" });
  const [customAudioFile, setCustomAudioFile] = useState<File | null>(null);
  const [query, setQuery] = useState("");
  const [tracks, setTracks] = useState<{ name: string; url: string }[]>([]);
  const [loadingMusic, setLoadingMusic] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [effect, setEffect] = useState("none");
  const [template, setTemplate] = useState("none");
  const [rawFile, setRawFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [fileType, setFileType] = useState<"video" | "image">("video");
  const [uploading, setUploading] = useState(false);

  const detectMediaType = (f: File): "video" | "image" => {
    const ext = f.name.split(".").pop()?.toLowerCase() || "";
    const videoExts = ["mp4", "mov", "webm", "mkv", "avi", "3gp", "m4v"];
    if (f.type.startsWith("video/") || videoExts.includes(ext)) return "video";
    return "image";
  };

  const searchMusic = async (q: string) => {
    setQuery(q);
    const term = q.trim() || "Bongo Flava";
    setLoadingMusic(true);
    try {
      const apiEndpoint = ["https:", "//", "itunes", ".", "apple", ".", "com", "/search?term="].join("");
      const res = await fetch(apiEndpoint + encodeURIComponent(term) + "&media=music&limit=15");
      const data = await res.json();
      if (data.results) {
        setTracks(
          data.results
            .filter((i: any) => i.previewUrl)
            .map((i: any) => ({ name: `${i.trackName} - ${i.artistName}`, url: i.previewUrl }))
        );
      }
    } catch {}
    setLoadingMusic(false);
  };

  useEffect(() => {
    searchMusic("Bongo Flava");
  }, []);

  const togglePlay = (url: string) => {
    if (!audioRef.current || !url) return;
    if (playing && audioRef.current.src === url) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.pause();
      audioRef.current.src = url;
      audioRef.current.volume = 1.0;
      audioRef.current.load();
      audioRef.current
        .play()
        .then(() => setPlaying(true))
        .catch(() => {
          setPlaying(false);
        });
    }
  };

  const effClass =
    effect === "bw" ? "grayscale" :
    effect === "vintage" ? "sepia contrast-125" :
    effect === "neon" ? "saturate-200 contrast-125" :
    effect === "warm" ? "sepia-[.35] saturate-150" : "";

  const publish = async () => {
    if (!rawFile) return;
    setUploading(true);
    if (audioRef.current) audioRef.current.pause();
    const ext = rawFile.name.split(".").pop() || "mp4";
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${ext}`;
    const { error } = await supabase.storage.from("vibelink-media").upload(fileName, rawFile);
    if (error) { alert("Error: " + error.message); setUploading(false); return; }
    const pubUrl = supabase.storage.from("vibelink-media").getPublicUrl(fileName).data.publicUrl;

    let finalSongUrl = song.url;
    if (customAudioFile) {
      const aName = `audio-${Date.now()}.${customAudioFile.name.split(".").pop() || "mp3"}`;
      const { error: aErr } = await supabase.storage.from("vibelink-media").upload(aName, customAudioFile);
      if (!aErr) {
        finalSongUrl = supabase.storage.from("vibelink-media").getPublicUrl(aName).data.publicUrl;
      }
    }

    const encoded = `${caption.trim() || "VibeLink"}|||${effect}|||${template}|||${song.name}|||${finalSongUrl}`;
    const { data } = await supabase
      .from("vibelink_posts")
      .insert([{ author: currentUser, caption: encoded, media_url: pubUrl, media_type: fileType, likes: 0 }])
      .select()
      .single();
    setUploading(false);
    if (data) onPublished(data);
    onClose();
  };
  return (
    <div className="absolute inset-0 bg-[#0f172a] z-30 flex flex-col overflow-hidden text-white">
      <audio ref={audioRef} loop preload="auto" />

      <div className="px-4 py-2.5 border-b border-slate-800 flex justify-between items-center shrink-0">
        <span className="font-bold text-emerald-400 text-xs">🎬 VIBELINK STUDIO</span>
        <button
          onClick={() => { if (audioRef.current) audioRef.current.pause(); onClose(); }}
          className="bg-slate-800 px-2.5 py-1 rounded text-xs"
        >
          Funga ✕
        </button>
      </div>

      <div className="flex-1 min-h-[160px] relative flex items-center justify-center bg-black overflow-hidden">
        {template === "trending" && <div className="absolute top-3 left-3 bg-rose-600 text-white text-[10px] font-black px-2.5 py-1 rounded-full z-20">🔥 TRENDING</div>}
        {template === "promo" && <div className="absolute top-0 inset-x-0 bg-emerald-500 text-slate-950 text-[11px] font-black py-1 text-center z-20">📢 TANGAZO MAALUM</div>}
        {template === "frame" && <div className="absolute inset-2 border-2 border-emerald-400 rounded-xl pointer-events-none z-20" />}

        {!previewUrl ? (
          <label className="cursor-pointer flex flex-col items-center gap-2 p-6 border-2 border-dashed border-slate-700 rounded-2xl text-center">
            <span className="text-3xl">📹</span>
            <span className="text-xs font-bold text-emerald-400">Chagua Video au Picha</span>
            <input
              type="file"
              accept="video/*,image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setRawFile(f);
                  setPreviewUrl(URL.createObjectURL(f));
                  setFileType(detectMediaType(f));
                }
              }}
              className="hidden"
            />
          </label>
        ) : fileType === "video" ? (
          <video src={previewUrl} className={`w-full h-full object-contain ${effClass}`} muted={Boolean(song.url)} autoPlay loop playsInline />
        ) : (
          <img src={previewUrl} alt="" className={`w-full h-full object-contain ${effClass}`} />
        )}

        <div className="absolute right-2.5 top-4 flex flex-col gap-2 bg-black/60 p-2 rounded-2xl z-20">
          <button
            onClick={() => setTool(tool === "caption" ? "none" : "caption")}
            className={`flex flex-col items-center text-[9px] p-1 rounded-lg ${tool === "caption" ? "bg-emerald-500 text-slate-950 font-bold" : ""}`}
          >
            <span>📝</span>Caption
          </button>
          <button
            onClick={() => setTool(tool === "music" ? "caption" : "music")}
            className={`flex flex-col items-center text-[9px] p-1 rounded-lg ${tool === "music" ? "bg-emerald-500 text-slate-950 font-bold" : ""}`}
          >
            <span>🎵</span>Mziki
          </button>
          <button
            onClick={() => setTool(tool === "effect" ? "caption" : "effect")}
            className={`flex flex-col items-center text-[9px] p-1 rounded-lg ${tool === "effect" ? "bg-emerald-500 text-slate-950 font-bold" : ""}`}
          >
            <span>✨</span>Effects
          </button>
          <button
            onClick={() => setTool(tool === "template" ? "caption" : "template")}
            className={`flex flex-col items-center text-[9px] p-1 rounded-lg ${tool === "template" ? "bg-emerald-500 text-slate-950 font-bold" : ""}`}
          >
            <span>🎨</span>Template
          </button>
        </div>

        <div className="absolute bottom-2 left-3 right-14 bg-black/75 px-3 py-1.5 rounded-full flex items-center justify-between text-[11px] z-20">
          <span
            onClick={() => setTool(tool === "music" ? "caption" : "music")}
            className="truncate text-emerald-300 cursor-pointer flex-1"
          >
            🎵 {song.name}
          </span>
          {song.url && (
            <button
              onClick={() => togglePlay(song.url)}
              className="ml-2 bg-emerald-500 text-slate-950 font-bold px-2.5 py-0.5 rounded-full text-[10px] shrink-0"
            >
              {playing ? "⏸ Pause" : "▶ Play"}
            </button>
          )}
        </div>
      </div>

      {tool !== "none" && (
        <div className="bg-[#0f172a] border-t border-slate-800 p-3 text-xs space-y-2 z-30 shrink-0">
          {tool === "music" && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => searchMusic(e.target.value)}
                  placeholder="Tafuta wimbo (mfano: Diamond, Marioo)..."
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white outline-none"
                />
                <button
                  onClick={() => setTool("caption")}
                  className="bg-emerald-500 text-slate-950 font-bold px-2.5 py-1.5 rounded-lg text-[10px] shrink-0"
                >
                  ✓ Sawa
                </button>
              </div>
              {loadingMusic && <p className="text-[10px] text-emerald-400">Inaleta nyimbo online...</p>}
              <div className="max-h-24 overflow-y-auto space-y-1">
                {tracks.map((tr, i) => (
                  <div key={i} className={`flex justify-between items-center p-1.5 rounded border ${song.name === tr.name ? "bg-emerald-500/20 border-emerald-500" : "bg-slate-900 border-slate-800"}`}>
                    <button
                      onClick={() => {
                        setSong(tr);
                        setCustomAudioFile(null);
                        togglePlay(tr.url);
                        setTool("caption");
                      }}
                      className="truncate flex-1 text-left pr-2"
                    >
                      {tr.name}
                    </button>
                    <button
                      onClick={() => {
                        setSong(tr);
                        setCustomAudioFile(null);
                        togglePlay(tr.url);
                      }}
                      className="bg-emerald-500 text-slate-950 px-2 py-0.5 rounded font-bold text-[10px]"
                    >
                      {playing && song.url === tr.url ? "⏸" : "▶"}
                    </button>
                  </div>
                ))}
              </div>
              <label className="block text-center bg-slate-800 py-1.5 rounded-lg text-emerald-400 font-bold cursor-pointer">
                📂 Au Chagua Wimbo Kwenye Simu/PC Yako
                <input
                  type="file"
                  accept="audio/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const u = URL.createObjectURL(f);
                      setCustomAudioFile(f);
                      setSong({ name: f.name, url: u });
                      togglePlay(u);
                      setTool("caption");
                    }
                  }}
                  className="hidden"
                />
              </label>
            </div>
          )}

          {tool === "effect" && (
            <div className="grid grid-cols-5 gap-1">
              {["none", "neon", "warm", "vintage", "bw"].map((e) => (
                <button
                  key={e}
                  onClick={() => { setEffect(e); setTool("caption"); }}
                  className={`py-1.5 rounded uppercase text-[10px] font-bold ${effect === e ? "bg-emerald-500 text-slate-950" : "bg-slate-900"}`}
                >
                  {e}
                </button>
              ))}
            </div>
          )}

          {tool === "template" && (
            <div className="grid grid-cols-4 gap-1">
              {["none", "trending", "promo", "frame"].map((tp) => (
                <button
                  key={tp}
                  onClick={() => { setTemplate(tp); setTool("caption"); }}
                  className={`py-1.5 rounded uppercase text-[10px] font-bold ${template === tp ? "bg-purple-600 text-white" : "bg-slate-900"}`}
                >
                  {tp}
                </button>
              ))}
            </div>
          )}

          {tool === "caption" && (
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={2}
              placeholder="Andika maelezo..."
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white outline-none"
            />
          )}
        </div>
      )}

      <div className="p-3 bg-[#0b1120] border-t border-slate-800 flex gap-2 shrink-0">
        <label className="bg-slate-800 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer">
          🔄 Badili
          <input
            type="file"
            accept="video/*,image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setRawFile(f);
                setPreviewUrl(URL.createObjectURL(f));
                setFileType(detectMediaType(f));
              }
            }}
            className="hidden"
          />
        </label>
        <button
          onClick={publish}
          disabled={!rawFile || uploading}
          className="flex-1 bg-emerald-500 disabled:opacity-40 text-slate-950 font-bold py-2 rounded-xl text-xs"
        >
          {uploading ? "Inapakia..." : "🚀 Chapisha Sasa"}
        </button>
      </div>
    </div>
  );
}
