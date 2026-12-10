"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Phone, Truck } from "@/components/ui/icons";

/** Thin plum utility bar: rotating announcements on the left, phone / help / track order on the right (desktop). */
export default function AnnouncementBar({ messages, phone }: { messages: string[]; phone?: string | null }) {
  const list = messages.length ? messages : ["Nationwide delivery across Pakistan"];
  const [i, setI] = useState(0);
  useEffect(() => {
    if (list.length < 2) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % list.length), 4500);
    return () => window.clearInterval(t);
  }, [list.length]);
  return (
    <div className="bg-plum text-ivory" role="region" aria-label="Store announcements">
      <div className="container-x flex h-9 items-center justify-center gap-6 text-xs sm:text-[13px] lg:justify-between">
        <p key={i} className="animate-fade-in flex min-w-0 items-center gap-2 truncate">
          <Truck className="size-4 shrink-0 text-gold" strokeWidth={1.6} aria-hidden="true" />
          <span className="truncate">{list[i % list.length]}</span>
        </p>
        <ul className="hidden shrink-0 items-center gap-5 text-ivory/90 lg:flex">
          {phone && (
            <li>
              <a href={`tel:${phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1.5 hover:text-gold">
                <Phone className="size-3.5" strokeWidth={1.8} aria-hidden="true" /> {phone}
              </a>
            </li>
          )}
          <li><Link href="/pages/contact" className="hover:text-gold">Help</Link></li>
          <li aria-hidden="true" className="h-3 w-px bg-ivory/30" />
          <li><Link href="/account" className="hover:text-gold">Track Order</Link></li>
        </ul>
      </div>
    </div>
  );
}
