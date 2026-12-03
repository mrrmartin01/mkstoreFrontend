"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { _siteConfig } from "@/config/site";

type AuthShellProps = {
  children: React.ReactNode;
  title: string;
  subtitle: string;
};

export default function AuthShell({
  children,
  title,
  subtitle,
}: AuthShellProps) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#f5f5f7] text-[#1d1d1f] dark:bg-black dark:text-[#f5f5f7]">
      {/* Soft Apple-blue atmosphere - not a purple gradient */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -right-[20%] -top-[30%] h-[70vmin] w-[70vmin] rounded-full bg-[#0071e3]/[0.07] blur-[100px] dark:bg-[#2997ff]/[0.12]" />
        <div className="absolute -bottom-[25%] -left-[15%] h-[55vmin] w-[55vmin] rounded-full bg-[#0071e3]/[0.05] blur-[90px] dark:bg-[#2997ff]/[0.08]" />
      </div>

      <header className="relative z-10 flex h-11 items-center justify-center border-b border-black/[0.08] bg-[#f5f5f7]/80 backdrop-blur-xl dark:border-white/10 dark:bg-black/70">
        <Link
          href="/"
          className="text-[12px] font-semibold tracking-[-0.01em] opacity-90 transition hover:opacity-100"
        >
          {_siteConfig.name}
        </Link>
      </header>

      <main className="relative z-10 flex flex-1 flex-col items-center px-5 pb-20 pt-12 md:pt-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[440px]"
        >
          <div className="mb-9 text-center">
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mb-7 flex size-[72px] items-center justify-center rounded-full bg-gradient-to-b from-[#2d2d2f] to-[#1d1d1f] shadow-[0_8px_28px_rgba(0,0,0,0.18)] dark:from-[#3a3a3c] dark:to-[#2c2c2e]"
            >
              <span className="text-[22px] font-semibold tracking-tight text-white">
                MK
              </span>
            </motion.div>
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.025em] md:text-[32px]">
              {title}
            </h1>
            <p className="mt-2 text-[17px] leading-snug text-[#6e6e73] dark:text-[#a1a1a6]">
              {subtitle}
            </p>
          </div>

          {children}
        </motion.div>
      </main>

      <footer className="relative z-10 border-t border-black/[0.06] py-5 text-center text-[12px] text-[#6e6e73] dark:border-white/10 dark:text-[#a1a1a6]">
        Copyright © {new Date().getFullYear()} {_siteConfig.name}. All rights
        reserved.
      </footer>
    </div>
  );
}
