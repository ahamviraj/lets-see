import Image from "next/image";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-xl w-full bg-white border border-[#E5DFD3] rounded-2xl p-8 shadow-sm text-center">
        <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3] p-2.5 flex items-center justify-center">
          <Image
            src="/brand/logo-mark.svg"
            alt="Let's See logo"
            width={48}
            height={48}
            priority
          />
        </div>
        <span className="inline-block font-mono text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A] mb-3">
          Scaffold Ready
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#111827] mb-2">
          Let&apos;s See
        </h1>
        <p className="text-base font-semibold text-[#D97706] mb-4">
          &ldquo;What will you do next?&rdquo;
        </p>
        <p className="text-sm text-[#4B5563]">
          Next.js App Router, Warm Daylight Studio tokens, and Gemini API SDK are wired and ready for core feature implementation.
        </p>
      </div>
    </main>
  );
}
