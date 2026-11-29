"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 320);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top of home page"
      title="Instant back to top"
      className="animate-scale-in group fixed bottom-[84px] right-4 sm:bottom-[88px] sm:right-5 z-40 inline-flex items-center gap-1.5 px-3 py-2 sm:px-3.5 sm:py-2 rounded-full bg-surface/95 backdrop-blur-md border border-subtle hover:border-brand text-xs font-extrabold text-ink shadow-lg hover:shadow-xl transition-all cursor-pointer"
    >
      <ArrowUp className="w-3.5 h-3.5 text-brand transition-transform duration-200 group-hover:-translate-y-0.5" />
      <span className="hidden sm:inline">Top</span>
    </button>
  );
}
