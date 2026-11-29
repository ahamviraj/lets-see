"use client";

import Image from "next/image";
import { ExternalLink } from "lucide-react";

export function LandingFooter() {
  return (
    <footer className="bg-white border-t border-[#E5DFD3] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#FAF8F5] border border-[#E5DFD3] p-1 flex items-center justify-center">
              <Image
                src="/brand/logo-mark.svg"
                alt="Let's See logo"
                width={22}
                height={22}
              />
            </div>
            <div>
              <div className="text-sm font-extrabold text-[#111827] leading-tight">
                Let&apos;s See
              </div>
              <div className="text-[11px] text-[#9CA3AF] leading-tight">
                What will you do next?
              </div>
            </div>
          </div>

          {/* Center text */}
          <p className="text-xs text-[#9CA3AF] text-center">
            UnsaidTalks AI-Powered Career Hackathon 2026 · Powered by{" "}
            <span className="font-semibold text-[#D97706]">Google Gemini</span>
          </p>

          {/* GitHub link */}
          <a
            href="https://github.com/ahamviraj/lets-see"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#E5DFD3] bg-[#FAF8F5] hover:border-[#111827] text-xs font-bold text-[#374151] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View on GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
