import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://lets-see-ai.vercel.app"
  ),
  title: "Let's See — What will you do next?",
  description:
    "AI-powered career development platform with calibrated skill diagnostics, role-grounded gap analysis, and time-budgeted weekly roadmaps.",
  openGraph: {
    title: "Let's See — What will you do next?",
    description:
      "Where do I stand? What do I need? What do I do next? Calibrated career guidance powered by Gemini.",
    images: ["/brand/readme-banner.png"],
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("lets-see:theme");if(t==="daylight"||t==="obsidian"||t==="slate"||t==="sage"||t==="rose"){document.documentElement.setAttribute("data-theme",t);}else{document.documentElement.setAttribute("data-theme","daylight");}}catch(e){document.documentElement.setAttribute("data-theme","daylight");}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="daylight"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-canvas text-ink selection:bg-brand-soft selection:text-ink"
      >
        {children}
      </body>
    </html>
  );
}
