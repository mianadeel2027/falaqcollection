"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Logo from "./Logo";
import { useStore } from "./StoreProvider";
import type { NavItem } from "@/lib/nav";
import { Heart, Menu, Search, ShoppingBag, User, X, ChevronRight, ChevronDown, Sparkles } from "@/components/ui/icons";

function SearchForm({ id, autoFocus = false, onDone }: { id: string; autoFocus?: boolean; onDone?: () => void }) {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);
  return (
    <form
      role="search"
      className="flex h-11 w-full overflow-hidden rounded-md border border-gold/60 bg-white focus-within:border-plum"
      onSubmit={(e) => {
        e.preventDefault();
        const q = new FormData(e.currentTarget).get("q")?.toString().trim();
        if (q) {
          router.push(`/search?q=${encodeURIComponent(q)}`);
          onDone?.();
        }
      }}
    >
      <label htmlFor={id} className="sr-only">Search products</label>
      <input ref={ref} id={id} name="q" type="search" placeholder="Search suits, bedding & more" autoComplete="off" className="min-w-0 flex-1 bg-transparent px-4 text-[15px] text-charcoal outline-none placeholder:text-muted/80" />
      <button type="submit" className="grid w-12 shrink-0 place-items-center bg-plum text-ivory transition-colors hover:bg-plum-deep" aria-label="Search">
        <Search className="size-5" strokeWidth={1.8} />
      </button>
    </form>
  );
}

export default function Header({ nav, logoUrl }: { nav: NavItem[]; logoUrl: string | null }) {
  const { cartCount, wishlist, ready } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();

  // Close drawers on navigation
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // Open the search bar when the mobile tab bar asks for it
  useEffect(() => {
    const open = () => {
      setSearchOpen(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    window.addEventListener("falaq:search", open);
    return () => window.removeEventListener("falaq:search", open);
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href.split("?")[0]) && href !== "/shop");
  const iconBtn = "relative inline-flex size-11 items-center justify-center rounded-full text-plum transition-colors hover:bg-rose-soft";
  const action = "relative flex flex-col items-center gap-1 rounded-md px-2 py-1 text-xs text-charcoal transition-colors hover:text-plum";
  const badge = "absolute -top-1.5 -right-2 grid size-[18px] place-items-center rounded-full bg-plum text-[10px] font-semibold text-ivory";

  return (
    <header className="sticky top-0 z-40 bg-ivory/95 shadow-[0_2px_16px_-8px_rgb(57_48_47/0.25)] backdrop-blur supports-[backdrop-filter]:bg-ivory/90">
      <div className="container-x flex h-16 items-center gap-3 sm:h-[72px] lg:h-24 lg:gap-10">
        <button type="button" className={`${iconBtn} -ml-2 lg:hidden`} aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
          <Menu className="size-6" strokeWidth={1.6} />
        </button>

        <Link href="/" aria-label="Falaq Collection home" className="mx-auto shrink-0 lg:mx-0">
          <Logo className="h-10 w-auto sm:h-12 lg:h-16" logoUrl={logoUrl} />
        </Link>

        <div className="hidden max-w-xl flex-1 lg:block">
          <SearchForm id="header-search" />
        </div>

        <div className="flex items-center gap-1 lg:ml-auto lg:gap-4">
          <button type="button" className={`${iconBtn} lg:hidden`} aria-label="Search products" aria-expanded={searchOpen} onClick={() => setSearchOpen((v) => !v)}>
            <Search className="size-5" strokeWidth={1.7} />
          </button>
          <Link href="/account" className={`${action} hidden lg:flex`}>
            <User className="size-6 text-plum" strokeWidth={1.5} />
            Account
          </Link>
          <Link href="/wishlist" className={`${action} hidden lg:flex`} aria-label={`Wishlist, ${wishlist.length} items`}>
            <span className="relative">
              <Heart className="size-6 text-plum" strokeWidth={1.5} />
              {ready && <span className={badge}>{wishlist.length}</span>}
            </span>
            Wishlist
          </Link>
          <Link href="/cart" className={`${action} max-lg:size-11 max-lg:justify-center max-lg:p-0`} aria-label={`Shopping cart, ${cartCount} items`}>
            <span className="relative">
              <ShoppingBag className="size-6 text-plum" strokeWidth={1.5} />
              {ready && <span className={`${badge} ${cartCount ? "" : "max-lg:hidden"}`}>{cartCount}</span>}
            </span>
            <span className="hidden lg:inline">Cart</span>
          </Link>
        </div>
      </div>

      <nav aria-label="Main" className="hidden border-t border-line/70 lg:block">
        <ul className="container-x flex h-[52px] items-center justify-center gap-8 text-[15px] font-medium">
          {nav.map((item) => (
            <li key={item.href} className="group relative">
              {item.accent ? (
                <Link href={item.href} className="inline-flex items-center gap-1.5 rounded-full bg-plum px-5 py-2 text-ivory transition-colors hover:bg-plum-deep">
                  <Sparkles className="size-4 text-gold" strokeWidth={1.8} aria-hidden="true" /> {item.label}
                </Link>
              ) : (
                <Link
                  href={item.href}
                  className={`relative inline-flex items-center gap-1 py-3.5 transition-colors hover:text-plum after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-gold after:transition-transform hover:after:scale-x-100 ${isActive(item.href) ? "text-plum after:scale-x-100" : "text-charcoal"}`}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  aria-haspopup={item.children ? "true" : undefined}
                >
                  {item.label}
                  {item.children && <ChevronDown className="size-4 text-muted transition-transform group-hover:rotate-180" aria-hidden="true" />}
                </Link>
              )}
              {item.children && (
                <div className="invisible absolute top-full left-1/2 z-50 -translate-x-1/2 pt-1 opacity-0 transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <ul className="min-w-64 rounded-md border border-line bg-white py-2 shadow-soft">
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} className="block px-5 py-2.5 text-sm text-charcoal hover:bg-ivory hover:text-plum">{c.label}</Link>
                      </li>
                    ))}
                    <li className="mt-1 border-t border-line pt-1">
                      <Link href={item.href} className="block px-5 py-2.5 text-sm font-medium text-plum hover:bg-ivory">Shop all {item.label}</Link>
                    </li>
                  </ul>
                </div>
              )}
            </li>
          ))}
        </ul>
      </nav>

      {searchOpen && (
        <div className="animate-fade-in border-t border-line bg-ivory lg:hidden">
          <div className="container-x py-3">
            <SearchForm id="mobile-search" autoFocus onDone={() => setSearchOpen(false)} />
          </div>
        </div>
      )}

      {/* Portal to <body>: the header's backdrop-blur makes it the containing block for
          position:fixed children, which squeezed the drawer into the 64px header. */}
      {menuOpen && createPortal(
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className="absolute inset-0 bg-charcoal/40" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
          <div
            className="animate-fade-in absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-ivory shadow-soft"
            // Close on any link tap, including links to the page already open (e.g. Home on the homepage)
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) setMenuOpen(false);
            }}
          >
            <div className="flex h-16 items-center justify-between border-b border-line px-4">
              <Logo className="h-9 w-auto" logoUrl={logoUrl} />
              <button type="button" className={iconBtn} aria-label="Close menu" onClick={() => setMenuOpen(false)}>
                <X className="size-6" strokeWidth={1.5} />
              </button>
            </div>
            <ul className="flex-1 overflow-y-auto py-2">
              {nav.map((item) => (
                <li key={item.href} className="border-b border-line/60 last:border-0">
                  {item.children ? (
                    <details className="group">
                      <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between px-5 font-display text-xl [&::-webkit-details-marker]:hidden">
                        {item.label}
                        <ChevronDown className="size-4 text-gold-deep transition-transform group-open:rotate-180" />
                      </summary>
                      <ul className="pb-2">
                        {item.children.map((c) => (
                          <li key={c.href}><Link href={c.href} className="flex min-h-11 items-center px-8 text-[15px] text-charcoal/90">{c.label}</Link></li>
                        ))}
                        <li><Link href={item.href} className="flex min-h-11 items-center px-8 text-[15px] font-medium text-plum">Shop all {item.label}</Link></li>
                      </ul>
                    </details>
                  ) : (
                    <Link href={item.href} className={`flex min-h-13 items-center justify-between px-5 font-display text-xl ${item.accent ? "text-plum" : ""}`}>
                      {item.label}
                      <ChevronRight className="size-4 text-gold-deep" />
                    </Link>
                  )}
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-2 gap-2 border-t border-line p-4 text-sm">
              <Link href="/account" className="btn-outline">Account</Link>
              <Link href="/account" className="btn-outline">Track Order</Link>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </header>
  );
}
