import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Wifi } from "lucide-react";
import { DesktopApp } from "@/components/desktop/desktop-app";
import { OrbitProvider } from "@/components/orbit-provider";
import { getCurrentWorkspace } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ORBIT for Windows — Desktop workspace",
  description: "The ORBIT desktop command center: dashboard, notes, files, calendar, finance, AI and devices.",
};

export default async function DesktopPage() {
  const { workspace, hasSession } = await getCurrentWorkspace();

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-[#080F22] p-3 sm:p-4 lg:p-5">
      <div className="pointer-events-none absolute inset-0 ring-grid opacity-60" />
      <div className="pointer-events-none absolute -top-32 start-1/4 size-[520px] rounded-full bg-brand-600/22 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-40 end-1/4 size-[560px] rounded-full bg-violet-600/20 blur-[140px]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.05),transparent_60%)]" />

      <div className="relative flex w-full max-w-[1560px] flex-col items-center">
        <div className="mb-2.5 hidden w-full items-center justify-between px-1 text-white/45 md:flex">
          <div className="flex items-center gap-3 text-[10.5px]">
            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5">Windows 11 · x64</span>
            <span className="inline-flex items-center gap-1.5"><Wifi size={11} /> ORBIT Cloud connected</span>
            <span className="inline-flex items-center gap-1.5"><ShieldCheck size={11} /> Encrypted sync</span>
          </div>
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10.5px] text-white/60 transition hover:bg-white/10 hover:text-white">
            <ArrowLeft size={11} className="rtl:rotate-180" /> ORBIT platform
          </Link>
        </div>

        <OrbitProvider initialWorkspace={workspace} hasSession={hasSession} scopeDirection={false}>
          <DesktopApp />
        </OrbitProvider>

        <p className="mt-2.5 hidden text-center text-[10px] text-white/35 md:block">
          ORBIT 3.0.4 · Your Digital Command Center · Press ⌘K / Ctrl+K to search
        </p>
      </div>
    </div>
  );
}
