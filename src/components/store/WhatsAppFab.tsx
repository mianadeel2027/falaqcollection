"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { WhatsAppIcon, X } from "@/components/ui/icons";

const HIDDEN_ON = ["/checkout", "/admin"];

/**
 * Floating WhatsApp chat support. Hidden until a number is saved in admin settings.
 * Tap opens a small support card; "Start chat" opens WhatsApp with a pre-filled message
 * (product name and link are added on product pages).
 */
export default function WhatsAppFab({ number, siteUrl, storeName, greeting }: { number: string | null; siteUrl: string; storeName: string; greeting: string | null }) {
  const pathname = usePathname();
  // Remember which page the card was opened on, so it closes by itself after navigation.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const open = openOn === pathname;
  const setOpen = (v: boolean) => {
    if (v) setTitle(document.title.split(" | ")[0]);
    setOpenOn(v ? pathname : null);
  };
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!number || HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;
  const base = greeting?.trim() || `Assalam o Alaikum! I'd like some help with shopping at ${storeName}.`;
  const text = pathname.startsWith("/products/") && title ? `${base}\n\nProduct: ${title}\n${siteUrl}${pathname}` : base;
  const href = `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

  return (
    <div className="fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 flex flex-col items-end gap-3 sm:right-6 lg:bottom-6">
      {open && (
        <div id="wa-support" role="dialog" aria-label="WhatsApp chat support" className="w-72 overflow-hidden rounded-xl bg-white shadow-soft ring-1 ring-black/5">
          <div className="flex items-start justify-between gap-3 bg-[#075E54] px-4 py-3 text-white">
            <div>
              <p className="font-semibold">{storeName}</p>
              <p className="text-xs text-white/80">Chat support on WhatsApp</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="-mr-1 grid size-8 place-items-center rounded-full hover:bg-white/10"><X className="size-4" /></button>
          </div>
          <div className="space-y-3 bg-[#ECE5DD] p-4">
            <p className="max-w-[90%] rounded-lg rounded-tl-none bg-white px-3 py-2 text-sm text-charcoal shadow-sm">
              Assalam o Alaikum! 👋 How can we help you? Ask us about sizes, fabric, delivery or your order.
            </p>
            <a href={href} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white hover:brightness-95">
              <WhatsAppIcon className="size-5" /> Start chat
            </a>
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="wa-support"
        aria-label={open ? "Close WhatsApp chat" : "Chat with us on WhatsApp"}
        className="grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-soft transition-transform hover:scale-105"
      >
        {open ? <X className="size-6" /> : <WhatsAppIcon className="size-7" />}
      </button>
    </div>
  );
}
