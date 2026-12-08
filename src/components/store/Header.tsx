"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";
import { useStore } from "./StoreProvider";
import { Heart, Menu, Search, ShoppingBag, User, X, ChevronRight } from "@/components/ui/icons";

type NavItem = { label: string; href: string; accent?: boolean };

export default function Header({ nav, logoUrl }: { nav: NavItem[]; logoUrl: string | null }) {
  const { cartCount, wishlist, ready } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const searchRef = useRef<HTMLInputElement>(null);

  // Close drawers on navigation
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
    document.body.style.overflow = menuOpen ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, menuOpen]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href.split("?")[0]));
  const iconBase = "relative size-10 sm:size-11 items-center justify-center rounded-full text-charcoal transition-colors hover:bg-rose-soft hover:text-plum";
  const iconBtn = "relative inline-flex size-10 sm:size-11 items-center justify-center rounded-full text-charcoal transition-colors hover:bg-rose-soft hover:text-plum";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ivory/95 backdrop-blur supports-[backdrop-filter]:bg-ivory/85">
      <div className="container-x flex h-16 items-center justify-between gap-1 lg:h-20">
        <div className="flex items-center gap-1 lg:w-1/3">
          <button type="button" className={`${iconBtn} lg:hidden`} aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
            <Menu className="size-6" strokeWidth={1.5} />
          </button>
          <button type="button" className={iconBtn} aria-label="Search products" onClick={() => setSearchOpen((v) => !v)}>
            <Search className="size-5" strokeWidth={1.6} />
          </button>
        </div>

        <Link href="/" aria-label="Falaq Collection home" className="shrink-0">
          <Logo className="h-9 w-auto sm:h-12 lg:h-14" logoUrl={logoUrl} />
        </Link>

        <div className="flex items-center justify-end gap-0.5 lg:w-1/3">
          <Link href="/account" className={`${iconBase} hidden sm:inline-flex`} aria-label="My account">
            <User className="size-5" strokeWidth={1.6} />
          </Link>
          <Link href="/wishlist" className={iconBtn} aria-label={`Wishlist, ${wishlist.length} items`}>
            <Heart className="size-5" strokeWidth={1.6} />
            {ready && wishlist.length > 0 && <span className="absolute top-1.5 right-1.5 grid size-4 place-items-center rounded-full bg-gold text-[10px] font-semibold text-charcoal">{wishlist.length}</span>}
          </Link>
          <Link href="/cart" className={iconBtn} aria-label={`Shopping cart, ${cartCount} items`}>
            <ShoppingBag className="size-5" strokeWidth={1.6} />
            {ready && cartCount > 0 && <span className="absolute top-1.5 right-1.5 grid size-4 place-items-center rounded-full bg-plum text-[10px] font-semibold text-ivory">{cartCount}</span>}
          </Link>
        </div>
      </div>

      <nav aria-label="Main" className="hidden border-t border-line/70 lg:block">
        <ul className="container-x flex h-12 items-center justify-center gap-7 text-[13px] font-medium tracking-[0.12em] uppercase">
          {nav.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`relative py-3 transition-colors hover:text-plum ${item.accent ? "text-plum" : "text-charcoal"} after:absolute after:inset-x-0 after:-bottom-px after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform hover:after:scale-x-100 ${isActive(item.href) ? "text-plum after:scale-x-100" : ""}`}
                aria-current={isActive(item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {searchOpen && (
        <div className="animate-fade-in border-t border-line bg-ivory">
          <form
            role="search"
            className="container-x flex items-center gap-3 py-4"
            onSubmit={(e) => {
              e.preventDefault();
              const q = new FormData(e.currentTarget).get("q")?.toString().trim();
              if (q) router.push(`/search?q=${encodeURIComponent(q)}`);
            }}
          >
            <label htmlFor="site-search" className="sr-only">Search products</label>
            <input ref={searchRef} id="site-search" name="q" type="search" placeholder="Search suits, bedsheets, razai…" className="input flex-1" autoComplete="off" />
            <button type="submit" className="btn-primary">Search</button>
          </form>
        </div>
      )}

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className="absolute inset-0 bg-charcoal/40" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
          <div className="animate-fade-in absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-ivory shadow-soft">
            <div className="flex h-16 items-center justify-between border-b border-line px-4">
              <Logo className="h-9 w-auto" logoUrl={logoUrl} />
              <button type="button" className={iconBtn} aria-label="Close menu" onClick={() => setMenuOpen(false)}>
                <X className="size-6" strokeWidth={1.5} />
              </button>
            </div>
            <ul className="flex-1 overflow-y-auto py-2">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={`flex min-h-13 items-center justify-between px-5 font-display text-xl ${item.accent ? "text-plum" : ""}`}>
                    {item.label}
                    <ChevronRight className="size-4 text-gold-deep" />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-2 gap-2 border-t border-line p-4 text-sm">
              <Link href="/account" className="btn-outline">Account</Link>
              <Link href="/wishlist" className="btn-outline">Wishlist</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
