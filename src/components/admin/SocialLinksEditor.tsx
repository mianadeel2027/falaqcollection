"use client";
import { useState } from "react";
import { SOCIAL_PLATFORMS, MAX_SOCIAL_LINKS, type SocialLink } from "@/lib/social";
import { Plus, Trash2, ArrowUp, ArrowDown } from "@/components/ui/icons";

/** Add, remove and reorder social media links. Submits as one hidden JSON field named "socialLinks". */
export default function SocialLinksEditor({ initial, error }: { initial: SocialLink[]; error?: string }) {
  const [rows, setRows] = useState<SocialLink[]>(initial);
  const update = (i: number, patch: Partial<SocialLink>) => setRows((r) => r.map((row, j) => (j === i ? { ...row, ...patch } : row)));
  const move = (i: number, by: number) =>
    setRows((r) => {
      const next = [...r];
      const [row] = next.splice(i, 1);
      next.splice(i + by, 0, row);
      return next;
    });
  const unused = SOCIAL_PLATFORMS.find((p) => !rows.some((r) => r.platform === p.id))?.id ?? "other";

  return (
    <div className="space-y-3">
      <input type="hidden" name="socialLinks" value={JSON.stringify(rows)} />
      {rows.length === 0 && <p className="rounded-sm bg-ivory p-3 text-sm text-muted">No social links yet. Add one below; icons show in the footer and on the contact page.</p>}
      {rows.map((row, i) => {
        const meta = SOCIAL_PLATFORMS.find((p) => p.id === row.platform);
        return (
          <div key={i} className="grid gap-2 rounded-sm border border-line p-3 sm:grid-cols-[180px_1fr_auto] sm:items-center">
            <select aria-label={`Platform ${i + 1}`} value={row.platform} onChange={(e) => update(i, { platform: e.target.value as SocialLink["platform"] })} className="input">
              {SOCIAL_PLATFORMS.map((p) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
            <input aria-label={`${meta?.label ?? "Link"} URL`} type="url" inputMode="url" value={row.url} placeholder={meta?.placeholder} onChange={(e) => update(i, { url: e.target.value })} className="input" />
            <div className="flex gap-1">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="grid size-10 place-items-center rounded-sm border border-line disabled:opacity-30" aria-label="Move up"><ArrowUp className="size-4" /></button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} className="grid size-10 place-items-center rounded-sm border border-line disabled:opacity-30" aria-label="Move down"><ArrowDown className="size-4" /></button>
              <button type="button" onClick={() => setRows((r) => r.filter((_, j) => j !== i))} className="grid size-10 place-items-center rounded-sm border border-line text-danger" aria-label={`Remove ${meta?.label ?? "link"}`}><Trash2 className="size-4" /></button>
            </div>
          </div>
        );
      })}
      {rows.length < MAX_SOCIAL_LINKS && (
        <button type="button" onClick={() => setRows((r) => [...r, { platform: unused, url: "" }])} className="btn-outline">
          <Plus className="size-4" /> Add social link
        </button>
      )}
      {error ? <p className="text-sm text-danger">{error}</p> : <p className="text-xs text-muted">Paste the full link of your page. Remove a row to hide that icon. Click “Save settings” after changes.</p>}
    </div>
  );
}
