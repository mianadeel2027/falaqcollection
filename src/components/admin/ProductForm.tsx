"use client";
import { useActionState, useEffect, useRef, useState, startTransition } from "react";
import Img from "@/components/ui/Img";
import { saveProduct, type AdminState } from "@/app/admin/actions";
import { KIND_ATTRIBUTES } from "@/lib/constants";
import { ArrowUp, ArrowDown, Trash2, Plus } from "@/components/ui/icons";

type Variant = { id?: string; size: string; color: string; stock: number };
type Product = {
  id: string; name: string; slug: string; description: string; categoryId: string; price: number; salePrice: number | null; sku: string | null; fabric: string | null; stock: number;
  isActive: boolean; isFeatured: boolean; isBestSeller: boolean; seoTitle: string | null; seoDesc: string | null;
  attributes: Record<string, string>; images: { url: string; alt: string | null }[]; variants: Variant[];
};

function F({ label, name, error, hint, children }: { label: string; name: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  );
}

export default function ProductForm({ categories, product }: { categories: { id: string; name: string; kind: string }[]; product?: Product }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(saveProduct, {});
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? categories[0]?.id ?? "");
  const [images, setImages] = useState(product?.images ?? []);
  const [variants, setVariants] = useState<Variant[]>(product?.variants ?? []);
  const [attributes, setAttributes] = useState<Record<string, string>>(product?.attributes ?? {});
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!state.saved) return;
    // Sync with what the server stored (new image URLs, new option ids).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setImages(state.saved.images);
    setVariants(state.saved.variants);
    setNewFiles([]);
    if (fileRef.current) fileRef.current.value = "";
  }, [state.saved]);
  const kind = categories.find((c) => c.id === categoryId)?.kind ?? "HOME";
  const attrFields = KIND_ATTRIBUTES[kind] ?? [];
  const sizeLabel = ["LADIES", "GENTS"].includes(kind) ? "Size" : "Size / dimensions";
  const e = state.errors ?? {};
  const totalVariantStock = variants.reduce((n, v) => n + (Number(v.stock) || 0), 0);

  const move = (i: number, d: number) => setImages((xs) => { const c = [...xs]; const [x] = c.splice(i, 1); c.splice(i + d, 0, x); return c; });

  return (
    <form
      onSubmit={(ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.currentTarget);
        fd.delete("newImagesPicker");
        newFiles.forEach((f) => fd.append("newImages", f));
        startTransition(() => action(fd));
      }}
      className="grid gap-6 xl:grid-cols-[1fr_340px]"
      noValidate
    >
      {product && <input type="hidden" name="id" value={product.id} />}
      <input type="hidden" name="variants" value={JSON.stringify(variants)} />
      <input type="hidden" name="images" value={JSON.stringify(images)} />
      <input type="hidden" name="attributes" value={JSON.stringify(attributes)} />

      <div className="space-y-6">
        <section className="card space-y-4 p-5 sm:p-6">
          <F label="Product name" name="name" error={e.name}><input id="name" name="name" defaultValue={product?.name} className="input" required /></F>
          <F label="Description" name="description" error={e.description}><textarea id="description" name="description" rows={5} defaultValue={product?.description} className="input py-3" /></F>
          <div className="grid gap-4 sm:grid-cols-2">
            <F label="Category" name="categoryId" error={e.categoryId}>
              <select id="categoryId" name="categoryId" value={categoryId} onChange={(ev) => setCategoryId(ev.target.value)} className="input">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </F>
            <F label="Fabric" name="fabric" error={e.fabric} hint="e.g. Lawn, Cotton, Khaddar, Velvet"><input id="fabric" name="fabric" defaultValue={product?.fabric ?? ""} className="input" /></F>
          </div>
          {attrFields.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {attrFields.map((a) => (
                <F key={a.key} label={a.label} name={`attr-${a.key}`}>
                  <input id={`attr-${a.key}`} value={attributes[a.key] ?? ""} onChange={(ev) => setAttributes((x) => ({ ...x, [a.key]: ev.target.value }))} className="input" />
                </F>
              ))}
            </div>
          )}
        </section>

        <section className="card space-y-4 p-5 sm:p-6">
          <h2 className="text-sm font-semibold tracking-[0.15em] uppercase">Images</h2>
          <p className="text-xs text-muted">Portrait 4:5 photos look best (e.g. 1200×1500). The first image is the main photo. JPG, PNG or WebP up to 5 MB each.</p>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {images.map((im, i) => (
              <li key={im.url + i} className="space-y-1">
                <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-rose-soft"><Img src={im.url} alt="" fill sizes="120px" className="object-cover" />{i === 0 && <span className="absolute top-1 left-1 rounded-sm bg-plum px-1.5 text-[10px] text-ivory">Main</span>}</div>
                <div className="flex justify-between">
                  <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move earlier" className="p-1 disabled:opacity-30"><ArrowUp className="size-4 -rotate-90" /></button>
                  <button type="button" onClick={() => setImages((xs) => xs.filter((_, j) => j !== i))} aria-label="Remove image" className="p-1 text-danger"><Trash2 className="size-4" /></button>
                  <button type="button" disabled={i === images.length - 1} onClick={() => move(i, 1)} aria-label="Move later" className="p-1 disabled:opacity-30"><ArrowDown className="size-4 -rotate-90" /></button>
                </div>
              </li>
            ))}
          </ul>
          <input ref={fileRef} type="file" name="newImagesPicker" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={(ev) => setNewFiles(Array.from(ev.target.files ?? []))} className="block w-full text-sm file:mr-3 file:rounded-sm file:border-0 file:bg-plum file:px-4 file:py-2 file:text-ivory" />
          {newFiles.length > 0 && <p className="text-xs text-muted">{newFiles.length} new image(s) will be uploaded when you save.</p>}
        </section>

        <section className="card space-y-4 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-[0.15em] uppercase">Options &amp; stock</h2>
            <button type="button" onClick={() => setVariants((v) => [...v, { size: "", color: "", stock: 0 }])} className="btn-outline min-h-9 px-3 text-xs"><Plus className="size-4" /> Add option</button>
          </div>
          <p className="text-xs text-muted">Add one row per {sizeLabel.toLowerCase()} and colour combination with its own stock. Leave empty for a product with a single option.</p>
          {variants.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-sm">
                <thead><tr className="text-left text-xs text-muted"><th className="pb-2 font-medium">{sizeLabel}</th><th className="pb-2 font-medium">Colour</th><th className="pb-2 font-medium">Stock</th><th /></tr></thead>
                <tbody>
                  {variants.map((v, i) => (
                    <tr key={v.id ?? `n${i}`}>
                      <td className="pr-2 pb-2"><input aria-label={`${sizeLabel} ${i + 1}`} value={v.size} onChange={(ev) => setVariants((xs) => xs.map((x, j) => (j === i ? { ...x, size: ev.target.value } : x)))} className="input min-h-10" placeholder={["LADIES", "GENTS"].includes(kind) ? "M" : "King 90×100 in"} /></td>
                      <td className="pr-2 pb-2"><input aria-label={`Colour ${i + 1}`} value={v.color} onChange={(ev) => setVariants((xs) => xs.map((x, j) => (j === i ? { ...x, color: ev.target.value } : x)))} className="input min-h-10" placeholder="Plum" /></td>
                      <td className="pr-2 pb-2"><input aria-label={`Stock ${i + 1}`} type="number" min={0} value={v.stock} onChange={(ev) => setVariants((xs) => xs.map((x, j) => (j === i ? { ...x, stock: Number(ev.target.value) } : x)))} className="input min-h-10 w-24" /></td>
                      <td className="pb-2"><button type="button" onClick={() => setVariants((xs) => xs.filter((_, j) => j !== i))} aria-label="Remove option" className="p-2 text-danger"><Trash2 className="size-4" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-sm">Total stock: <strong>{totalVariantStock}</strong></p>
            </div>
          ) : (
            <F label="Stock quantity" name="stock" error={e.stock}><input id="stock" name="stock" type="number" min={0} defaultValue={product?.stock ?? 0} className="input max-w-40" /></F>
          )}
        </section>

        <section className="card space-y-4 p-5 sm:p-6">
          <h2 className="text-sm font-semibold tracking-[0.15em] uppercase">Search engine listing</h2>
          <F label="URL slug" name="slug" error={e.slug} hint="Leave empty to create it from the name."><input id="slug" name="slug" defaultValue={product?.slug} className="input" /></F>
          <F label="SEO title" name="seoTitle" error={e.seoTitle} hint="Optional, up to 70 characters."><input id="seoTitle" name="seoTitle" maxLength={70} defaultValue={product?.seoTitle ?? ""} className="input" /></F>
          <F label="SEO description" name="seoDesc" error={e.seoDesc} hint="Optional, up to 170 characters."><textarea id="seoDesc" name="seoDesc" maxLength={170} rows={2} defaultValue={product?.seoDesc ?? ""} className="input py-3" /></F>
        </section>
      </div>

      <div className="space-y-6">
        <section className="card space-y-4 p-5 sm:p-6">
          <h2 className="text-sm font-semibold tracking-[0.15em] uppercase">Pricing</h2>
          <F label="Regular price (Rs.)" name="price" error={e.price}><input id="price" name="price" type="number" min={1} inputMode="numeric" defaultValue={product?.price} className="input" /></F>
          <F label="Sale price (Rs.)" name="salePrice" error={e.salePrice} hint="Leave empty when not on sale."><input id="salePrice" name="salePrice" type="number" min={0} inputMode="numeric" defaultValue={product?.salePrice ?? ""} className="input" /></F>
          <F label="SKU" name="sku" error={e.sku}><input id="sku" name="sku" defaultValue={product?.sku ?? ""} className="input" /></F>
        </section>
        <section className="card space-y-3 p-5 sm:p-6">
          <h2 className="text-sm font-semibold tracking-[0.15em] uppercase">Visibility</h2>
          {[
            { name: "isActive", label: "Visible in store", on: product?.isActive ?? true },
            { name: "isFeatured", label: "Featured on homepage", on: product?.isFeatured ?? false },
            { name: "isBestSeller", label: "Best seller", on: product?.isBestSeller ?? false },
          ].map((c) => (
            <label key={c.name} className="flex min-h-9 items-center gap-3 text-sm"><input type="checkbox" name={c.name} defaultChecked={c.on} className="size-4 accent-plum" /> {c.label}</label>
          ))}
        </section>
        <div className="card sticky bottom-4 space-y-3 p-5">
          {state.message && <p className={`text-sm ${state.ok ? "text-success" : "text-danger"}`} role="status">{state.message}</p>}
          <button type="submit" disabled={pending} className="btn-primary w-full">{pending ? "Saving…" : product ? "Save changes" : "Create product"}</button>
        </div>
      </div>
    </form>
  );
}
