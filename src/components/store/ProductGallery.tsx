"use client";
import { useState } from "react";
import Img from "@/components/ui/Img";
import { X, ZoomIn, ChevronLeft, ChevronRight } from "@/components/ui/icons";

export default function ProductGallery({ images, name }: { images: { url: string; alt: string | null }[]; name: string }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [lightbox, setLightbox] = useState(false);
  const list = images.length ? images : [{ url: "/placeholders/p01.svg", alt: name }];
  const current = list[active];
  const go = (d: number) => setActive((i) => (i + d + list.length) % list.length);

  return (
    <div className="flex min-w-0 flex-col-reverse gap-3 md:flex-row">
      {list.length > 1 && (
        <ul className="no-scrollbar flex gap-2 overflow-x-auto md:w-20 md:flex-col md:overflow-visible" aria-label="Product images">
          {list.map((img, i) => (
            <li key={img.url + i} className="shrink-0">
              <button type="button" onClick={() => setActive(i)} aria-label={`Show image ${i + 1}`} aria-current={i === active} className={`relative block aspect-[4/5] w-16 overflow-hidden rounded-sm border-2 md:w-20 ${i === active ? "border-plum" : "border-transparent opacity-75 hover:opacity-100"}`}>
                <Img src={img.url} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="relative flex-1">
        <div
          className="relative aspect-[4/5] cursor-zoom-in overflow-hidden rounded-card bg-rose-soft"
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
          }}
          onMouseLeave={() => setZoom(null)}
          onClick={() => setLightbox(true)}
        >
          <Img
            src={current.url}
            alt={current.alt ?? name}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-200"
            style={zoom ? { transform: "scale(2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
          />
          <span className="pointer-events-none absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-white/90 shadow-soft"><ZoomIn className="size-5" /></span>
        </div>
        {list.length > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} className="absolute top-1/2 left-2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-soft md:hidden" aria-label="Previous image"><ChevronLeft className="size-5" /></button>
            <button type="button" onClick={() => go(1)} className="absolute top-1/2 right-2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-soft md:hidden" aria-label="Next image"><ChevronRight className="size-5" /></button>
          </>
        )}
      </div>

      {lightbox && (
        <div className="fixed inset-0 z-[60] bg-charcoal/95" role="dialog" aria-modal="true" aria-label={`${name} images`}>
          <button type="button" onClick={() => setLightbox(false)} className="absolute top-4 right-4 z-10 grid size-11 place-items-center rounded-full bg-white" aria-label="Close"><X className="size-6" /></button>
          <div className="absolute inset-0 overflow-auto">
            <div className="relative mx-auto aspect-[4/5] w-[180%] max-w-none sm:w-[120%] md:w-full md:max-w-3xl">
              <Img src={current.url} alt={current.alt ?? name} fill sizes="200vw" className="object-contain" />
            </div>
          </div>
          {list.length > 1 && (
            <div className="absolute inset-x-0 bottom-6 flex justify-center gap-3">
              <button type="button" onClick={() => go(-1)} className="grid size-11 place-items-center rounded-full bg-white" aria-label="Previous image"><ChevronLeft className="size-5" /></button>
              <button type="button" onClick={() => go(1)} className="grid size-11 place-items-center rounded-full bg-white" aria-label="Next image"><ChevronRight className="size-5" /></button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
