"use client";

import Image from "next/image";
import { ExternalLink } from "lucide-react";

export function LandingFooter() {
  return (
    <footer className="bg-surface border-t border-subtle pt-8 pb-20 sm:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-canvas border border-subtle p-1 flex items-center justify-center">
              <Image
                src="/brand/logo-mark.svg"
                alt="Let's See logo"
                width={22}
                height={22}
              />
            </div>
            <div>
              <div className="text-sm font-extrabold text-ink leading-tight">
                Let&apos;s See
              </div>
              <div className="text-[11px] text-ink-muted leading-tight">
                What will you do next?
              </div>
            </div>
          </div>

          <p className="text-xs text-ink-muted text-center">
            UnsaidTalks AI-Powered Career Hackathon 2026 · Powered by{" "}
            <span className="font-semibold text-brand">Google Gemini</span>
          </p>

          <a
            href="https://github.com/ahamviraj/lets-see"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-subtle bg-canvas hover:border-ink text-xs font-bold text-ink-2 hover:text-ink transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View on GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
