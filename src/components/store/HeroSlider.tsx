"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Img from "@/components/ui/Img";
import { ArrowRight, ChevronLeft, ChevronRight } from "@/components/ui/icons";

export type HeroSlide = {
  id: string;
  eyebrow?: string | null;
  title: string;
  subtitle?: string | null;
  image?: string | null;
  ctaLabel?: string | null;
  ctaHref?: string | null;
};

function Ornament() {
  return (
    <span aria-hidden="true" className="my-4 flex items-center sm:my-5 justify-center gap-3 text-gold">
      <span className="h-px w-8 bg-gold/80 sm:w-20" />
      <svg viewBox="0 0 20 20" className="size-4 fill-current"><path d="M10 0l2.6 7.4L20 10l-7.4 2.6L10 20l-2.6-7.4L0 10l7.4-2.6z" /></svg>
      <span className="h-px w-8 bg-gold/80 sm:w-20" />
    </span>
  );
}

export default function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [i, setI] = useState(0);
  const paused = useRef(false);
  const n = slides.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);

  useEffect(() => {
    if (n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => !paused.current && go(1), 6500);
    return () => window.clearInterval(t);
  }, [n, go]);

  if (!n) return null;
  return (
    <section
      className="relative isolate overflow-hidden bg-gradient-to-br from-rose-soft via-ivory to-rose-soft/60"
      aria-roledescription="carousel"
      aria-label="Featured collections"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
    >
      {/* soft gold sprigs */}
      <svg aria-hidden="true" viewBox="0 0 120 160" className="pointer-events-none absolute -top-4 right-0 hidden h-48 w-auto text-gold/50 lg:block">
        <path d="M110 0C90 40 70 70 30 100M95 30c-12-2-20 4-24 14 10 2 19-3 24-14zM80 55c-12-1-19 6-22 16 10 1 18-5 22-16zM62 78c-11 0-18 7-20 17 10 0 17-6 20-17z" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>

      <div className="relative">
        {slides.map((s, k) => (
          <div
            key={s.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${k + 1} of ${n}`}
            aria-hidden={k !== i}
            className={`transition-opacity duration-700 ${k === i ? "relative opacity-100" : "pointer-events-none absolute inset-0 opacity-0"}`}
          >
            <div className="container-x grid grid-cols-[44%_1fr] items-center gap-4 pt-5 pb-12 sm:gap-10 sm:pt-10 md:grid-cols-2 lg:min-h-[500px] lg:pt-8 lg:pb-12">
              <div className="relative mx-auto w-full max-w-[320px] lg:max-w-[400px]">
                <div aria-hidden="true" className="absolute -inset-1.5 rounded-t-full border border-gold/60 sm:-inset-3.5" />
                <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-rose shadow-soft">
                  {s.image && <Img src={s.image} alt="" fill priority={k === 0} sizes="(max-width: 768px) 80vw, 400px" className="object-cover" />}
                </div>
              </div>
              <div className="text-center text-plum">
                {s.eyebrow && <p className="eyebrow mb-3 hidden sm:block">{s.eyebrow}</p>}
                {k === 0 ? (
                  <h1 className="font-display text-[1.9rem] leading-[1.02] font-semibold text-balance sm:text-5xl md:text-6xl lg:text-7xl">{s.title}</h1>
                ) : (
                  <h2 className="font-display text-[1.7rem] leading-[1.04] font-semibold text-balance sm:text-5xl md:text-6xl lg:text-[4.2rem]">{s.title}</h2>
                )}
                {s.subtitle && <p className="mx-auto mt-2 line-clamp-3 max-w-md font-display text-base leading-snug text-charcoal/85 italic sm:mt-3 sm:text-2xl">{s.subtitle}</p>}
                <Ornament />
                {s.ctaLabel && s.ctaHref && (
                  <Link href={s.ctaHref} tabIndex={k === i ? 0 : -1} className="btn-primary min-h-10 gap-1.5 rounded-full px-4 text-[13px] whitespace-nowrap sm:min-h-12 sm:uppercase sm:gap-2 sm:px-8 sm:text-[13px] sm:tracking-[0.14em]">
                    {s.ctaLabel} <ArrowRight className="size-4" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {n > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className="absolute top-1/2 left-3 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-charcoal/55 text-ivory transition-colors hover:bg-plum lg:grid">
            <ChevronLeft className="size-5" />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next slide" className="absolute top-1/2 right-3 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-charcoal/55 text-ivory transition-colors hover:bg-plum lg:grid">
            <ChevronRight className="size-5" />
          </button>
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1">
            {slides.map((s, k) => (
              <button key={s.id} type="button" onClick={() => setI(k)} aria-label={`Show slide ${k + 1}`} aria-current={k === i} className="grid size-7 place-items-center">
                <span className={`block size-2.5 rounded-full border border-plum transition-colors ${k === i ? "bg-plum" : "bg-transparent"}`} />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
