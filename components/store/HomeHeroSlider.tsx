"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { _siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { heroImageSrc, salePercent } from "@/lib/productPrice";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";

const AUTOPLAY_MS = 5600;

type HomeHeroSliderProps = {
  slides: Product[];
};

export default function HomeHeroSlider({ slides }: HomeHeroSliderProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [direction, setDirection] = useState(1);
  const indexRef = useRef(0);
  const count = slides.length;
  const active = slides[index] ?? null;
  const save = active
    ? salePercent(active.price, active.compareAtPrice)
    : null;
  const image = active
    ? heroImageSrc(active.coverImageUrl || active.imageUrl)
    : null;

  indexRef.current = index;

  const goTo = useCallback(
    (next: number, dir: number) => {
      if (count < 2) return;
      setDirection(dir);
      setIndex(((next % count) + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (count < 2 || paused) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion) return;
    const id = window.setInterval(() => {
      goTo(indexRef.current + 1, 1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [count, paused, goTo]);

  if (!active) {
    return (
      <section className="relative flex h-[520px] items-end overflow-hidden bg-[#111] md:h-[600px]">
        <div className="maxContainer relative pb-12 text-white md:pb-16">
          <p className="text-[13px] font-medium uppercase tracking-[0.16em] text-white/70">
            {_siteConfig.name}
          </p>
          <h1 className="mt-2 max-w-xl text-[40px] font-semibold leading-[1.05] tracking-[-0.035em] md:text-[64px]">
            Clothing, considered.
          </h1>
          <p className="mt-3 max-w-md text-[17px] text-white/80 md:text-[19px]">
            Browse. Bag. Done.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-block text-[17px] text-white hover:underline"
          >
            Browse all ›
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section
      className="relative h-[520px] overflow-hidden bg-[#111] md:h-[640px]"
      aria-roledescription="carousel"
      aria-label="Featured pieces"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <AnimatePresence initial={false} custom={direction} mode="sync">
        <motion.div
          key={active.id}
          custom={direction}
          initial={{ opacity: 0, scale: 1.03, x: direction * 28 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exit={{ opacity: 0, scale: 1.01, x: direction * -20 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          {image ? (
            <Image
              src={image}
              alt={active.name}
              fill
              priority={index === 0}
              sizes="100vw"
              className="object-cover object-[center_12%] brightness-[1.06] contrast-[1.04] saturate-[1.06]"
            />
          ) : (
            <div className="absolute inset-0 bg-[#1d1d1f]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/15 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="maxContainer relative z-[1] flex h-full flex-col justify-end pb-20 text-white md:pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={`copy-${active.id}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-xl"
          >
            <p className="text-[13px] font-semibold tracking-[0.04em] text-white">
              {_siteConfig.name}
            </p>
            <p className="mt-2 text-[12px] font-medium uppercase tracking-[0.16em] text-white/65">
              {active.isOnSale ? "This week" : "Featured"}
            </p>
            <h1 className="mt-2 text-[40px] font-semibold leading-[1.05] tracking-[-0.035em] md:text-[64px]">
              {active.name}
            </h1>
            <p className="mt-3 text-[17px] text-white/80 md:text-[19px]">
              {active.description ?? "Clothing, considered."}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <Link
                href={`/products/${active.id}`}
                className="text-[17px] text-white hover:underline"
              >
                {save
                  ? `Shop from ${formatPrice(active.price)} ›`
                  : `Shop ${active.name} ›`}
              </Link>
              <Link
                href="/products"
                className="text-[17px] text-white/80 hover:text-white hover:underline"
              >
                Browse all ›
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {count > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-[2] flex justify-center md:bottom-7">
          <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-black/40 px-2.5 py-1.5 ring-1 ring-white/15 backdrop-blur-md">
            <button
              type="button"
              onClick={() => goTo(index - 1, -1)}
              className="flex size-8 items-center justify-center rounded-full text-white transition hover:bg-white/15"
              aria-label="Previous slide"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <div className="flex items-center gap-1.5 px-1" role="tablist">
              {slides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Show ${slide.name}`}
                  onClick={() => goTo(i, i > index ? 1 : -1)}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    i === index
                      ? "w-6 bg-white"
                      : "w-1.5 bg-white/40 hover:bg-white/70",
                  )}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => goTo(index + 1, 1)}
              className="flex size-8 items-center justify-center rounded-full text-white transition hover:bg-white/15"
              aria-label="Next slide"
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
