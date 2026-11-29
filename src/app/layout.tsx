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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-[#FAF8F5] text-[#111827] selection:bg-[#FEF3C7] selection:text-[#111827]"
      >
        {children}
      </body>
    </html>
  );
}
