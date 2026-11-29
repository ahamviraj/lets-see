"use client";

import { useId } from "react";

interface BrandLogoMarkProps {
  size?: number;
  className?: string;
}

export function BrandLogoMark({ size = 24, className = "" }: BrandLogoMarkProps) {
  const clipId = useId();

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      role="img"
      aria-label="Let's See logo"
      className={`shrink-0 transition-colors duration-200 ${className}`}
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M4 32C12 18 21.5 12 32 12C42.5 12 52 18 60 32C52 46 42.5 52 32 52C21.5 52 12 46 4 32Z" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="64" height="64" fill="var(--text-primary)" />
        <path
          d="M7 32C14 20.5 22.5 15.5 32 15.5C41.5 15.5 50 20.5 57 32C50 43.5 41.5 48.5 32 48.5C22.5 48.5 14 43.5 7 32Z"
          fill="var(--bg-surface)"
        />
        <circle cx="32" cy="32" r="20.5" fill="var(--text-primary)" />
        <circle cx="32" cy="32" r="14.5" fill="var(--bg-surface)" />
        <circle cx="32" cy="32" r="9.5" fill="var(--text-primary)" />
        <circle cx="35.6" cy="28.4" r="3.2" fill="var(--accent-primary)" />
      </g>

      <path
        d="M4 32C12 18 21.5 12 32 12C42.5 12 52 18 60 32C52 46 42.5 52 32 52C21.5 52 12 46 4 32Z"
        stroke="var(--text-primary)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
