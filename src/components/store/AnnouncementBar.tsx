"use client";
import { useEffect, useState } from "react";

export default function AnnouncementBar({ messages }: { messages: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (messages.length < 2) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % messages.length), 4500);
    return () => window.clearInterval(t);
  }, [messages.length]);
  if (!messages.length) return null;
  return (
    <div className="bg-plum text-ivory" role="region" aria-label="Store announcements">
      <div className="container-x flex h-9 items-center justify-center overflow-hidden text-center text-xs tracking-[0.14em] uppercase sm:text-[13px] sm:tracking-[0.16em]">
        <p key={i} className="animate-fade-in truncate">
          {messages[i]}
        </p>
      </div>
    </div>
  );
}
