import Link from "next/link";

export default function SectionHeading({ eyebrow, title, href, linkLabel = "View all", center = false, id }: { eyebrow?: string; title: string; href?: string; linkLabel?: string; center?: boolean; id?: string }) {
  return (
    <div className={`mb-8 flex flex-col gap-2 sm:mb-10 ${center ? "items-center text-center" : "sm:flex-row sm:items-end sm:justify-between"}`}>
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 id={id} className="section-title">{title}</h2>
        {center && <span aria-hidden="true" className="mx-auto mt-4 block h-px w-14 bg-gold" />}
      </div>
      {href && (
        <Link href={href} className="text-sm font-medium tracking-wide text-plum underline decoration-gold underline-offset-[6px] hover:decoration-plum">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
