import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-[60vh] place-items-center bg-ivory px-6 text-center">
      <div>
        <p className="eyebrow">Page not found</p>
        <h1 className="mt-3 font-display text-5xl font-semibold text-plum">We couldn&apos;t find that page</h1>
        <p className="mt-3 text-muted">It may have moved, or the link may be incomplete.</p>
        <div className="mt-8 flex justify-center gap-3"><Link href="/" className="btn-primary">Go home</Link><Link href="/shop" className="btn-outline">Shop all</Link></div>
      </div>
    </div>
  );
}
