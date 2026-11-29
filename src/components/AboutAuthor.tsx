"use client";

import Image from "next/image";
import {
  Cpu,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Mail,
  MapPin,
  Sparkles,
  User,
} from "lucide-react";

const BUILDER_SKILLS = [
  "Python",
  "HTML5 & CSS3",
  "JavaScript",
  "Kotlin",
  "Android Development",
] as const;

const TECH_ATTRIBUTION = [
  "Next.js 16 (App Router)",
  "Gemini Fallback Chain",
  "Tailwind CSS v4",
  "Vercel",
] as const;

export function AboutAuthor() {
  return (
    <section
      id="about"
      className="bg-canvas border-t border-subtle py-16 sm:py-20 scroll-mt-20"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-brand-soft text-brand-ink border border-brand-border">
            <Sparkles className="w-3 h-3 text-brand" />
            Built Solo · UnsaidTalks Hackathon 2026
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
            About the Author
          </h2>
        </div>

        {/* 3-Layer Structured Profile Card */}
        <div className="hover-lift bg-surface border border-subtle rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-md space-y-6">
          {/* Layer 1: Header (GitHub Avatar + Identity + Solo Builder Badge) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-brand bg-muted shrink-0">
                <Image
                  src="https://avatars.githubusercontent.com/u/180491776?v=4"
                  alt="Viraj Dayal avatar"
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl sm:text-2xl font-extrabold text-ink tracking-tight">
                    Viraj Dayal
                  </h3>
                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-progress-soft text-progress-ink border border-progress-border">
                    @ahamviraj
                  </span>
                </div>
                <p className="text-sm font-semibold text-ink-2 mt-0.5">
                  Creator &amp; Solo Builder of Let&apos;s See
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase px-3 py-1.5 rounded-xl bg-brand-soft text-brand-ink border border-brand-border self-start sm:self-center">
              UnsaidTalks 2026 Entry
            </span>
          </div>

          {/* Layer 2: Ordered Metadata Grid + Builder Skills */}
          <div className="space-y-3 pt-4 border-t border-soft">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-canvas border border-subtle">
                <GraduationCap className="w-4 h-4 text-brand shrink-0" />
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                    Education
                  </div>
                  <div className="text-xs font-extrabold text-ink">
                    Senior Secondary (PCM) · NIOS
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-canvas border border-subtle">
                <MapPin className="w-4 h-4 text-progress shrink-0" />
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                    City
                  </div>
                  <div className="text-xs font-extrabold text-ink">
                    Lucknow, India
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-canvas border border-subtle">
                <User className="w-4 h-4 text-brand shrink-0" />
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                    Age &amp; Status
                  </div>
                  <div className="text-xs font-extrabold text-ink">
                    ~16 · Student Builder (Fresher)
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10.5px] font-bold uppercase text-ink-muted mr-1">
                Toolkit:
              </span>
              {BUILDER_SKILLS.map((skill) => (
                <span
                  key={skill}
                  className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg bg-muted text-ink border border-subtle"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Layer 3: Authentic Quote, Mission, Links & Architecture Strip */}
          <div className="space-y-4 pt-4 border-t border-soft">
            <div className="rounded-2xl bg-canvas border border-subtle p-4 space-y-2">
              <p className="font-mono text-xs sm:text-sm font-bold text-brand-ink">
                &ldquo;Jus&apos;a li&apos;l nerd try&apos;n to do something...&rdquo;
              </p>
              <p className="text-sm text-ink-2 leading-relaxed">
                Built <strong className="text-ink">Let&apos;s See</strong> solo
                to replace scattered playlists and generic advice with honest
                skill calibration, clear &ldquo;why&rdquo; reasoning, and
                realistic time-budgeted roadmaps.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <a
                  href="https://github.com/ahamviraj"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-contrast hover:bg-contrast-hover text-on-contrast text-xs font-bold transition-colors"
                >
                  <span>GitHub Profile</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <a
                  href="https://github.com/ahamviraj/lets-see"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-subtle bg-canvas hover:border-brand text-xs font-bold text-ink transition-colors"
                >
                  <FolderGit2 className="w-3.5 h-3.5 text-brand" />
                  <span>Source Repo</span>
                </a>

                <a
                  href="mailto:ahamviraj@gmail.com"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-subtle bg-canvas hover:border-progress text-xs font-bold text-ink transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-progress" />
                  <span>ahamviraj@gmail.com</span>
                </a>

                <a
                  href="https://instagram.com/static_viraj"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-subtle bg-canvas hover:border-ink text-xs font-bold text-ink transition-colors"
                >
                  <span>Instagram @static_viraj</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="pt-3 border-t border-soft flex flex-wrap items-center gap-2 text-[11px] font-mono text-ink-muted">
              <Cpu className="w-3.5 h-3.5 text-brand shrink-0" />
              <span className="font-bold text-ink-2">Stack:</span>
              {TECH_ATTRIBUTION.map((tech, i) => (
                <span key={tech}>
                  {tech}
                  {i < TECH_ATTRIBUTION.length - 1 ? " ·" : ""}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
