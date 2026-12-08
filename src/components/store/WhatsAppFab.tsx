"use client";
import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "@/components/ui/icons";

export default function WhatsAppFab({ number, siteUrl }: { number: string | null; siteUrl: string }) {
  const pathname = usePathname();
  if (!number) return null;
  const onProduct = pathname.startsWith("/products/");
  const title = typeof document !== "undefined" ? document.title.split(" | ")[0] : "";
  const text = onProduct
    ? `Assalam o Alaikum! I'm interested in "${title}": ${siteUrl}${pathname}`
    : "Assalam o Alaikum! I'd like some help with shopping at Falaq Collection.";
  return (
    <a
      href={`https://wa.me/${number}?text=${encodeURIComponent(text)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed right-4 bottom-4 z-40 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-soft transition-transform hover:scale-105 sm:right-6 sm:bottom-6"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
