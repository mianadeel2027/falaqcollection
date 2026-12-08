import Link from "next/link";
import Img from "@/components/ui/Img";
import { db } from "@/lib/db";
import { Card, PageHeader } from "@/components/admin/ui";
import { BannerForm, InstagramForm } from "@/components/admin/SimpleForms";
import { deleteInstagramPost } from "../../actions";

export default async function ContentAdmin() {
  const [banners, insta] = await Promise.all([db.banner.findMany({ orderBy: [{ placement: "asc" }, { sortOrder: "asc" }] }), db.instagramPost.findMany({ orderBy: { sortOrder: "asc" } })]);
  return (
    <>
      <PageHeader title="Homepage content" description="Hero banner, seasonal promotion and Instagram gallery. Featured products are set on each product; announcement messages, logo and contact details are in Settings." actions={<Link href="/admin/settings" className="btn-outline">Open settings</Link>} />
      <div className="space-y-6">
        {banners.map((b) => (
          <Card key={b.id} title={b.placement === "HERO" ? "Hero banner" : "Promotional banner"}>
            {b.image && <div className="relative mb-4 aspect-[16/6] overflow-hidden rounded-sm bg-rose-soft"><Img src={b.image} alt="" fill sizes="800px" className="object-cover" /></div>}
            <BannerForm b={b} />
          </Card>
        ))}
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
