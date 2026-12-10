"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, ClipboardList, Package, Tags, Users, MessageSquareQuote, ImageIcon, Settings, BarChart3, Newspaper, Menu, X, ExternalLink, Star, Upload } from "@/components/ui/icons";

const items = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", Icon: ClipboardList },
  { href: "/admin/products", label: "Products", Icon: Package },
  { href: "/admin/categories", label: "Categories", Icon: Tags },
  { href: "/admin/import", label: "Import products", Icon: Upload },
  { href: "/admin/customers", label: "Customers", Icon: Users },
  { href: "/admin/reviews", label: "Product reviews", Icon: Star },
  { href: "/admin/content", label: "Homepage content", Icon: ImageIcon },
  { href: "/admin/testimonials", label: "Testimonials", Icon: MessageSquareQuote },
  { href: "/admin/reports", label: "Reports", Icon: BarChart3 },
  { href: "/admin/subscribers", label: "Subscribers", Icon: Newspaper },
  { href: "/admin/settings", label: "Settings", Icon: Settings },
];

export default function AdminNav({ name, pendingOrders, pendingReviews, logout }: { name: string; pendingOrders: number; pendingReviews: number; logout: () => Promise<void> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const badge = (href: string) => (href === "/admin/orders" ? pendingOrders : href === "/admin/reviews" ? pendingReviews : 0);
  const nav = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <Link href="/admin" className="font-display text-2xl font-semibold text-ivory">Falaq <span className="text-gold">Admin</span></Link>
        <button type="button" className="text-ivory lg:hidden" aria-label="Close menu" onClick={() => setOpen(false)}><X className="size-6" /></button>
      </div>
      <ul className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
        {items.map(({ href, label, Icon }) => (
          <li key={href}>
            <Link href={href} onClick={() => setOpen(false)} aria-current={active(href) ? "page" : undefined} className={`flex min-h-10 items-center gap-3 rounded-sm px-3 text-sm transition-colors ${active(href) ? "bg-ivory/12 text-ivory" : "text-ivory/70 hover:bg-ivory/5 hover:text-ivory"}`}>
              <Icon className="size-[18px]" strokeWidth={1.6} />
              <span className="flex-1">{label}</span>
              {badge(href) > 0 && <span className="rounded-full bg-gold px-2 text-[11px] font-semibold text-charcoal">{badge(href)}</span>}
            </Link>
          </li>
        ))}
      </ul>
      <div className="space-y-2 border-t border-ivory/10 p-4 text-sm text-ivory/70">
        <a href="/" target="_blank" className="flex items-center gap-2 hover:text-ivory"><ExternalLink className="size-4" /> View store</a>
        <p className="truncate">Signed in as {name}</p>
        <form action={logout}><button type="submit" className="text-gold hover:underline">Sign out</button></form>
      </div>
    </nav>
  );
  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-charcoal px-4 lg:hidden">
        <button type="button" className="text-ivory" aria-label="Open menu" onClick={() => setOpen(true)}><Menu className="size-6" /></button>
        <span className="font-display text-xl text-ivory">Falaq <span className="text-gold">Admin</span></span>
        <span className="w-6" />
      </header>
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 bg-charcoal lg:block">{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close menu" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-charcoal">{nav}</aside>
        </div>
      )}
    </>
  );
}
