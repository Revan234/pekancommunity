"use client";

import { useEffect, useState } from "react";

interface IntroSplashProps {
  siteName?: string;
}

export function IntroSplash({ siteName = "PEKANCOMMUNITY" }: IntroSplashProps) {
  const [phase, setPhase] = useState<"visible" | "exiting" | "done">("visible");

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alreadyPlayed = sessionStorage.getItem("pc_intro_played") === "1";

    if (prefersReduced || alreadyPlayed) {
      setPhase("done");
      return;
    }

    sessionStorage.setItem("pc_intro_played", "1");

    const exitTimer = setTimeout(() => setPhase("exiting"), 1150);
    const doneTimer = setTimeout(() => setPhase("done"), 1750);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050507] transition-all duration-500 ease-out ${
        phase === "exiting" ? "pointer-events-none -translate-y-4 opacity-0" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center px-6 text-center">
        <div className="animate-splash-pulse mb-5 flex h-14 w-14 items-center justify-center border border-red-600/70 bg-red-600/10 text-base font-extrabold tracking-tighter text-red-500">
          PC
        </div>

        <p className="text-sm font-bold tracking-[0.38em] text-white uppercase sm:text-base">
          {siteName}
        </p>
        <p className="mt-2 font-mono text-[10px] tracking-[0.28em] text-zinc-500 uppercase">
          Pekanbaru • Community Network
        </p>

        <div className="mt-7 h-[2px] w-48 overflow-hidden bg-white/10">
          <div className="animate-splash-line h-full w-full bg-red-600" />
        </div>
      </div>
    </div>
  );
}
