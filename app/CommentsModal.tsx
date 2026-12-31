"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "./supabase";

export default function CommentsModal({ post, currentUser, onClose }: any) {
  const [comments, setComments] = useState<any[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadComments = async () => {
      const { data } = await supabase
        .from("vibelink_comments")
        .select("*")
        .eq("post_id", post.id)
        .order("id", { ascending: true });
      if (data) setComments(data);
      setLoading(false);
    };
    loadComments();
  }, [post.id]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const val = text.trim();
    setText("");
    const { data, error } = await supabase
      .from("vibelink_comments")
      .insert([{ post_id: post.id, author: currentUser, text: val }])
      .select()
      .single();
    if (!error && data) {
      setComments((prev) => [...prev, data]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center">
      <div className="w-full max-w-md bg-[#0f172a] border-t sm:border border-slate-800 rounded-t-2xl sm:rounded-2xl h-[65vh] flex flex-col">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs font-bold text-emerald-400">
            Comments ({comments.length})
          </span>
          <button onClick={onClose} className="bg-slate-800 px-2.5 py-1 rounded-full text-xs">
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
          {loading ? (
            <p className="text-center text-slate-400 py-8">Inapakia maoni...</p>
          ) : comments.length === 0 ? (
            <p className="text-center text-slate-400 py-8">
              Hakuna comment bado. Kuwa wa kwanza kuandika!
            </p>
          ) : (
            comments.map((c) => (
              <div key={c.id} className="bg-slate-900 border border-slate-800/80 p-3 rounded-xl space-y-1">
                <p className="font-bold text-emerald-400 text-[11px]">{c.author}</p>
                <p className="text-slate-200">{c.text}</p>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSend} className="p-3 border-t border-slate-800 flex gap-2 bg-[#0b1120]">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Andika comment yako..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-full px-4 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            className="bg-emerald-500 text-slate-950 font-bold px-4 py-2 rounded-full text-xs"
          >
            Tuma
          </button>
        </form>
      </div>
    </div>
  );
}
