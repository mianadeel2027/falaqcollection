import Link from "next/link";
import Img from "@/components/ui/Img";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { Card, PageHeader } from "@/components/admin/ui";
import { BannerForm, InstagramForm } from "@/components/admin/SimpleForms";
import { HomeCategoriesForm, HomeLookForm } from "@/components/admin/HomeForms";
import { deleteBanner, deleteInstagramPost } from "../../actions";

export default async function ContentAdmin() {
  const [s, banners, cats, insta] = await Promise.all([
    getSettings(),
    db.banner.findMany({ orderBy: [{ placement: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }] }),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true, image: true, isActive: true, showOnHome: true } }),
    db.instagramPost.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  const hero = banners.filter((b) => b.placement === "HERO");
  const promo = banners.filter((b) => b.placement === "PROMO");

  const preview = (image: string | null, wide = false) => (
    <div className={`relative shrink-0 overflow-hidden rounded-sm bg-rose-soft ${wide ? "aspect-[16/9] w-full sm:w-64" : "aspect-[4/5] w-full sm:w-40"}`}>
      {image ? <Img src={image} alt="" fill sizes="256px" className="object-cover" /> : <span className="grid h-full place-items-center p-2 text-center text-xs text-muted">No photo yet</span>}
    </div>
  );

  return (
    <>
      <PageHeader
        title="Homepage content"
        description="Everything on the homepage: logo, colours, hero slider, category tiles, promotion banner and product sections."
        actions={<a href="/" target="_blank" className="btn-outline">View homepage</a>}
      />
      <div className="space-y-6">
        <Card title="Hero slider">
          <p className="mb-4 text-sm text-muted">
            {hero.length ? "Slides show in order (lowest number first)." : "No slides yet: the homepage shows automatic slides made from your category photos. Add a slide to use your own photo and text."}
          </p>
          <div className="space-y-6">
            {hero.map((b, i) => (
              <div key={b.id} className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row">
                <div className="space-y-2">
                  {preview(b.image)}
                  <p className="text-xs text-muted">Slide {i + 1}{!b.isActive && " · hidden"}</p>
                  <form action={deleteBanner}><input type="hidden" name="id" value={b.id} /><button className="text-xs text-danger underline">Delete slide</button></form>
                </div>
                <div className="flex-1"><BannerForm b={b} /></div>
              </div>
            ))}
            <details className="rounded-sm border border-dashed border-line p-4" open={!hero.length}>
              <summary className="cursor-pointer font-medium text-plum">+ Add a slide</summary>
              <div className="mt-4"><BannerForm placement="HERO" /></div>
            </details>
          </div>
        </Card>

        <Card title="Categories on the homepage">
          <HomeCategoriesForm cats={cats} />
        </Card>

        <Card title="Promotion banner">
          {promo.length ? (
            promo.map((b) => (
              <div key={b.id} className="flex flex-col gap-4 sm:flex-row">
                <div className="space-y-2">
                  {preview(b.image, true)}
                  <form action={deleteBanner}><input type="hidden" name="id" value={b.id} /><button className="text-xs text-danger underline">Delete banner</button></form>
                </div>
                <div className="flex-1"><BannerForm b={b} /></div>
              </div>
            ))
          ) : (
            <>
              <p className="mb-4 text-sm text-muted">No banner yet: the homepage shows “A little luxury for every home” with a home category photo. Add one to use your own.</p>
              <BannerForm placement="PROMO" />
            </>
          )}
        </Card>

        <Card title="Logo, colours and product sections">
          <HomeLookForm s={s} />
          <p className="mt-4 text-sm text-muted">
            To feature a product or mark it as a best seller, open <Link href="/admin/products" className="text-plum underline">Products</Link> and use the Featured / Best seller buttons. A product appears in Top Sale when it has a sale price.
          </p>
        </Card>

        <Card title="Instagram gallery">
          <ul className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {insta.map((p) => (
              <li key={p.id} className="space-y-1">
                <div className="relative aspect-square overflow-hidden rounded-sm bg-rose-soft"><Img src={p.image} alt="" fill sizes="120px" className="object-cover" /></div>
                <form action={deleteInstagramPost}><input type="hidden" name="id" value={p.id} /><button className="text-xs text-danger underline">Remove</button></form>
              </li>
            ))}
          </ul>
          <InstagramForm />
        </Card>
      </div>
    </>
  );
}
