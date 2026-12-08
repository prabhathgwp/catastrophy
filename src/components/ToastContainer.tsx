"use client";

import React from "react";
import { Bookmark, ExternalLink, Info } from "lucide-react";
import { useSavedFinds } from "@/context/SavedFindsContext";

export function ToastContainer() {
  const { toasts } = useSavedFinds();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2.5"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-[#E8E2D9] bg-[#1C1C1C] px-4 py-2.5 text-xs font-medium tracking-wide text-[#FAF8F5] shadow-xl transition-all duration-300"
        >
          {toast.tone === "amazon" ? (
            <ExternalLink className="h-3.5 w-3.5 text-[#FF9900]" />
          ) : toast.tone === "saved" ? (
            <Bookmark className="h-3.5 w-3.5 fill-[#C86D51] text-[#C86D51]" />
          ) : (
            <Info className="h-3.5 w-3.5 text-[#FAF8F5]/70" />
          )}
          <span>{toast.text}</span>
        </div>
      ))}
    </div>
  );
}
